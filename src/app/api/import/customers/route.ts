import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Papa from 'papaparse';
import { CustomerPriority } from '@prisma/client';
import { CustomerImportData, BulkImportResult, ImportError } from '@/lib/types';
import { createAuditLog, AUDIT_ACTIONS, ENTITY_TYPES } from '@/lib/audit';

// Configuration for file upload
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ['text/csv', 'application/vnd.ms-excel'];

interface CSVRow {
  [key: string]: string;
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

    // Validate file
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

    // Create import job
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
      // Read and parse CSV
      const csvText = await file.text();
      const parseResult = Papa.parse<CSVRow>(csvText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim().toLowerCase()
      });

      if (parseResult.errors.length > 0) {
        await prisma.importJob.update({
          where: { id: importJob.id },
          data: {
            status: 'FAILED',
            completedAt: new Date(),
            errorDetails: { parseErrors: parseResult.errors }
          }
        });

        return NextResponse.json({
          error: 'CSV parsing failed',
          details: parseResult.errors
        }, { status: 400 });
      }

      const rows = parseResult.data;
      const errors: ImportError[] = [];
      const successfulImports: CustomerImportData[] = [];

      // Get all existing categories for the user
      const existingCategories = await prisma.customerCategory.findMany({
        where: { userId: session.user.id },
        select: { id: true, name: true }
      });

      // Process each row
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNumber = i + 2; // +2 because header is row 1, and we start from 0

        try {
          // Validate required fields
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

      // Bulk import successful records
      await bulkCreateCustomers(
        successfulImports, 
        session.user.id, 
        existingCategories
      );

      // Update import job with results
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

      // Create audit log for import
      await createAuditLog({
        userId: session.user.id,
        action: AUDIT_ACTIONS.IMPORT,
        entityType: ENTITY_TYPES.CUSTOMER,
        entityId: importJob.id,
        newValues: {
          fileName: file.name,
          fileSize: file.size,
          totalRows: rows.length,
          successRows: successfulImports.length,
          errorRows: errors.length,
          status: errors.length === rows.length ? 'FAILED' : 'COMPLETED'
        },
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
        userAgent: request.headers.get('user-agent') || undefined
      });

      const result: BulkImportResult = {
        success: errors.length < rows.length,
        totalRows: rows.length,
        successRows: successfulImports.length,
        errorRows: errors.length,
        errors,
        importJobId: importJob.id
      };

      return NextResponse.json({ data: result }, { status: 200 });

    } catch (error) {
      // Update import job with failure
      await prisma.importJob.update({
        where: { id: importJob.id },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          errorDetails: { 
            error: error instanceof Error ? error.message : 'Unknown error' 
          }
        }
      });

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
  // Map common column variations
  const companyName = row['company_name'] || row['company'] || row['şirket_adı'] || row['şirket'];
  const contactPerson = row['contact_person'] || row['contact'] || row['kişi'] || row['iletişim_kişisi'];
  const phone = row['phone'] || row['telefon'] || row['tel'];
  const notes = row['notes'] || row['notlar'] || row['not'];
  const address = row['address'] || row['adres'];
  const priority = row['priority'] || row['öncelik'] || row['priori'];
  const categoryName = row['category'] || row['kategori'] || row['category_name'];

  // Validate required fields
  if (!companyName || companyName.trim().length === 0) {
    throw new Error(`Row ${rowNumber}: Company name is required`);
  }

  if (!address || address.trim().length === 0) {
    throw new Error(`Row ${rowNumber}: Address is required`);
  }

  // Validate priority
  let validatedPriority: CustomerPriority = 'NORMAL';
  if (priority) {
    const priorityMap: { [key: string]: CustomerPriority } = {
      'low': 'LOW',
      'düşük': 'LOW',
      'normal': 'NORMAL',
      'high': 'HIGH',
      'yüksek': 'HIGH',
      'urgent': 'URGENT',
      'acil': 'URGENT'
    };
    
    const normalizedPriority = priority.toLowerCase().trim();
    if (priorityMap[normalizedPriority]) {
      validatedPriority = priorityMap[normalizedPriority];
    }
  }

  // Validate phone format if provided
  if (phone && !/^[\+]?[0-9\s\-\(\)]*$/.test(phone)) {
    throw new Error(`Row ${rowNumber}: Invalid phone format`);
  }

  return {
    companyName: companyName.trim(),
    contactPerson: contactPerson?.trim() || undefined,
    phone: phone?.trim() || undefined,
    notes: notes?.trim() || undefined,
    address: address.trim(),
    priority: validatedPriority,
    categoryName: categoryName?.trim() || undefined
  };
}

async function bulkCreateCustomers(
  customersData: CustomerImportData[],
  userId: string,
  existingCategories: { id: string; name: string }[]
) {
  const results = [];

  for (const customerData of customersData) {
    try {
      // Find or create category
      let categoryId: string | undefined;
      if (customerData.categoryName) {
        const existingCategory = existingCategories.find(
          cat => cat.name.toLowerCase() === customerData.categoryName!.toLowerCase()
        );
        
        if (existingCategory) {
          categoryId = existingCategory.id;
        } else {
          // Create new category
          const newCategory = await prisma.customerCategory.create({
            data: {
              userId,
              name: customerData.categoryName,
              color: '#3B82F6' // Default blue color
            }
          });
          categoryId = newCategory.id;
          existingCategories.push(newCategory); // Add to cache
        }
      }

      // Create customer
      const customer = await prisma.customer.create({
        data: {
          userId,
          companyName: customerData.companyName,
          contactPerson: customerData.contactPerson,
          phone: customerData.phone,
          notes: customerData.notes,
          priority: customerData.priority || 'NORMAL',
          categoryId,
          address: {
            text: customerData.address,
            coordinates: { lat: 0, lng: 0 }, // Will be geocoded later
            method: 'manual'
          }
        }
      });

      results.push(customer);

    } catch (error) {
      console.error('Error creating customer:', error);
      // Continue with other customers even if one fails
    }
  }

  return results;
}