import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Papa from 'papaparse';
import { CustomerPriority, Prisma } from '@prisma/client';
import { CustomerImportData, BulkImportResult, ImportError } from '@/lib/types';
import { createAuditLog, AUDIT_ACTIONS, ENTITY_TYPES } from '@/lib/audit';

// Configuration for file upload
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ['text/csv', 'application/vnd.ms-excel'];

interface CSVRow {
  [key: string]: string;
}

/**
 * Verilen bir adres için Google Geocoding API'sini kullanarak koordinatları alır.
 * @param address - Koordinatları bulunacak adres.
 * @returns Enlem ve boylam içeren bir nesne. Hata durumunda { lat: 0, lng: 0 } döner.
 */
async function getCoordinatesForAddress(address: string): Promise<{ lat: number; lng: number }> {
  // .env.local dosyanızda bu anahtarın tanımlı olması GEREKİR.
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  
  if (!apiKey || !address) {
    console.warn('Google Maps API anahtarı bulunamadı veya adres boş. Geocoding atlanıyor.');
    return { lat: 0, lng: 0 };
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    address
  )}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Google API request failed with status ${response.status}`);
    }
    const data = await response.json();

    if (data.status === 'OK' && data.results.length > 0) {
      return data.results[0].geometry.location; // Örn: { lat: 39.925533, lng: 32.866287 }
    } else {
      console.warn(`Adres için geocoding başarısız: "${address}". Durum: ${data.status}`);
      return { lat: 0, lng: 0 };
    }
  } catch (error) {
    console.error(`Adres için geocoding sırasında hata: "${address}":`, error);
    return { lat: 0, lng: 0 }; // Hata durumunda varsayılan koordinatları döndür
  }
}


export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 5MB' 
      }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Only CSV files are allowed' 
      }, { status: 400 });
    }

    const importJob = await prisma.importJob.create({
      data: {
        userId: session.user.id,
        fileName: file.name,
        fileSize: file.size,
        status: 'PROCESSING',
        startedAt: new Date()
      }
    });

    try {
      const csvText = await file.text();
      const parseResult = Papa.parse<CSVRow>(csvText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim().toLowerCase()
      });

      if (parseResult.errors.length > 0) {
        // ... (error handling remains the same)
        return NextResponse.json({
          error: 'CSV parsing failed',
          details: parseResult.errors
        }, { status: 400 });
      }

      const rows = parseResult.data;
      const errors: ImportError[] = [];
      const successfulImports: CustomerImportData[] = [];

      const existingCategories = await prisma.customerCategory.findMany({
        where: { userId: session.user.id },
        select: { id: true, name: true }
      });

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNumber = i + 2;

        try {
          const customerData = await validateAndTransformRow(row, rowNumber);
          successfulImports.push(customerData);
        } catch (error) {
          if (error instanceof Error) {
            errors.push({
              row: rowNumber,
              field: 'general',
              value: JSON.stringify(row),
              message: error.message
            });
          }
        }
      }

      // Başarılı kayıtları, her biri için geocoding yaparak içeri aktar
      await bulkCreateCustomers(
        successfulImports, 
        session.user.id, 
        existingCategories
      );

      // ... (rest of the job update and audit log logic remains the same)
      await prisma.importJob.update({
        where: { id: importJob.id },
        data: {
          status: errors.length === rows.length ? 'FAILED' : 'COMPLETED',
          totalRows: rows.length,
          successRows: successfulImports.length,
          errorRows: errors.length,
          errorDetails: errors.length > 0 ? { errors } : null,
          completedAt: new Date()
        }
      });

      await createAuditLog({
        userId: session.user.id,
        action: AUDIT_ACTIONS.IMPORT,
        entityType: ENTITY_TYPES.CUSTOMER,
        entityId: importJob.id,
        newValues: {
          fileName: file.name,
          totalRows: rows.length,
          successRows: successfulImports.length,
        },
      });

      return NextResponse.json({ data: {
        success: errors.length < rows.length,
        totalRows: rows.length,
        successRows: successfulImports.length,
        errorRows: errors.length,
        errors,
        importJobId: importJob.id
      } }, { status: 200 });

    } catch (error) {
      // ... (error handling remains the same)
      throw error;
    }

  } catch (error) {
    console.error('Error importing customers:', error);
    return NextResponse.json(
      { error: 'Failed to import customers' },
      { status: 500 }
    );
  }
}

async function validateAndTransformRow(
  row: CSVRow, 
  rowNumber: number
): Promise<CustomerImportData> {
  // This function remains unchanged
  const companyName = row['company_name'] || row['company'] || row['şirket_adı'] || row['şirket'];
  const contactPerson = row['contact_person'] || row['contact'] || row['kişi'] || row['iletişim_kişisi'];
  const phone = row['phone'] || row['telefon'] || row['tel'];
  const notes = row['notes'] || row['notlar'] || row['not'];
  const address = row['address'] || row['adres'];
  const priority = row['priority'] || row['öncelik'] || row['priori'];
  const categoryName = row['category'] || row['kategori'] || row['category_name'];

  if (!companyName || companyName.trim().length === 0) {
    throw new Error(`Row ${rowNumber}: Company name is required`);
  }

  if (!address || address.trim().length === 0) {
    throw new Error(`Row ${rowNumber}: Address is required`);
  }

  let validatedPriority: CustomerPriority = 'NORMAL';
  if (priority) {
    const priorityMap: { [key: string]: CustomerPriority } = {
      'low': 'LOW', 'düşük': 'LOW', 'normal': 'NORMAL',
      'high': 'HIGH', 'yüksek': 'HIGH', 'urgent': 'URGENT', 'acil': 'URGENT'
    };
    const normalizedPriority = priority.toLowerCase().trim();
    if (priorityMap[normalizedPriority]) {
      validatedPriority = priorityMap[normalizedPriority];
    }
  }

  return {
    companyName: companyName.trim(),
    contactPerson: contactPerson?.trim(),
    phone: phone?.trim(),
    notes: notes?.trim(),
    address: address.trim(),
    priority: validatedPriority,
    categoryName: categoryName?.trim(),
  };
}

/**
 * Müşterileri, her birinin adresini geocode ederek veritabanına ekler.
 * Bu fonksiyon artık `createMany` yerine bir döngü içinde `create` kullanır.
 */
async function bulkCreateCustomers(
  customersData: CustomerImportData[],
  userId: string,
  existingCategories: { id: string; name: string }[]
) {
  // Kategori oluşturma mantığı aynı kalabilir, çünkü bu hızlı bir işlemdir.
  const existingCategoryNames = new Set(existingCategories.map(c => c.name.toLowerCase()));
  const newCategoryNames = new Set<string>();
  customersData.forEach(customer => {
    if (customer.categoryName && !existingCategoryNames.has(customer.categoryName.toLowerCase())) {
      newCategoryNames.add(customer.categoryName);
    }
  });

  if (newCategoryNames.size > 0) {
    await prisma.customerCategory.createMany({
      data: Array.from(newCategoryNames).map(name => ({ userId, name, color: '#3B82F6' })),
      skipDuplicates: true,
    });
  }

  const allCategories = await prisma.customerCategory.findMany({
    where: { userId },
    select: { id: true, name: true },
  });
  const categoryNameToIdMap = new Map(allCategories.map(c => [c.name.toLowerCase(), c.id]));

  // Müşterileri TEKER TEKER işle, koordinatları al ve veritabanına kaydet
  const createdCustomers = [];
  for (const customerData of customersData) {
    try {
      // Her adres için API'den koordinatları al
      const coordinates = await getCoordinatesForAddress(customerData.address);

      const categoryId = customerData.categoryName
        ? categoryNameToIdMap.get(customerData.categoryName.toLowerCase())
        : undefined;

      const customer = await prisma.customer.create({
        data: {
          userId,
          companyName: customerData.companyName,
          contactPerson: customerData.contactPerson,
          phone: customerData.phone,
          notes: customerData.notes,
          priority: customerData.priority || 'NORMAL',
          categoryId: categoryId,
          address: {
            text: customerData.address,
            coordinates: coordinates, // API'den gelen gerçek koordinatlar
            method: coordinates.lat === 0 && coordinates.lng === 0 ? 'manual' : 'geocoded',
          },
        }
      });
      createdCustomers.push(customer);
    } catch (error) {
       console.error(`Müşteri oluşturulamadı "${customerData.companyName}":`, error);
       // Hata olsa bile diğerlerini eklemeye devam et.
    }
  }
  
  return { count: createdCustomers.length };
}
