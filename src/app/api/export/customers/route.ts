import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { createAuditLog, AUDIT_ACTIONS, ENTITY_TYPES } from '@/lib/audit';

interface ExportQuery {
  format: 'csv' | 'pdf' | 'excel';
  includeCategories?: string;
  includePriorities?: string;
  includeVisitHistory?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query: ExportQuery = {
      format: (searchParams.get('format') as ExportQuery['format']) || 'csv',
      includeCategories: searchParams.get('includeCategories') || 'true',
      includePriorities: searchParams.get('includePriorities') || 'true',
      includeVisitHistory: searchParams.get('includeVisitHistory') || 'false',
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined
    };

    // Build the where clause for filtering
    const whereClause: Record<string, unknown> = {
      userId: session.user.id
    };

    if (query.dateFrom || query.dateTo) {
      whereClause.createdAt = {};
      if (query.dateFrom) {
        whereClause.createdAt.gte = new Date(query.dateFrom);
      }
      if (query.dateTo) {
        whereClause.createdAt.lte = new Date(query.dateTo);
      }
    }

    // Fetch customers with related data
    const customers = await prisma.customer.findMany({
      where: whereClause,
      include: {
        category: query.includeCategories === 'true',
        visitHistory: query.includeVisitHistory === 'true' ? {
          orderBy: { visitDate: 'desc' }
        } : false
      },
      orderBy: {
        companyName: 'asc'
      }
    });

    // Create audit log for export
    await createAuditLog({
      userId: session.user.id,
      action: AUDIT_ACTIONS.EXPORT,
      entityType: ENTITY_TYPES.CUSTOMER,
      newValues: {
        format: query.format,
        customerCount: customers.length,
        includeCategories: query.includeCategories,
        includePriorities: query.includePriorities,
        includeVisitHistory: query.includeVisitHistory,
        dateRange: query.dateFrom || query.dateTo ? {
          from: query.dateFrom,
          to: query.dateTo
        } : null
      },
      ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined
    });

    // Handle different export formats
    switch (query.format) {
      case 'csv':
        return handleCSVExport(customers, query);
      case 'pdf':
        return NextResponse.json({ error: 'PDF export coming soon' }, { status: 501 });
      case 'excel':
        return NextResponse.json({ error: 'Excel export coming soon' }, { status: 501 });
      default:
        return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
    }

  } catch (error) {
    console.error('Error exporting customers:', error);
    return NextResponse.json(
      { error: 'Failed to export customers' },
      { status: 500 }
    );
  }
}

function handleCSVExport(customers: unknown[], query: ExportQuery) {
  const headers = [
    'Şirket Adı',
    'İletişim Kişisi',
    'Telefon',
    'Adres',
    'Notlar',
    'Oluşturma Tarihi'
  ];

  if (query.includePriorities === 'true') {
    headers.push('Öncelik');
  }

  if (query.includeCategories === 'true') {
    headers.push('Kategori');
  }

  if (query.includeVisitHistory === 'true') {
    headers.push('Son Ziyaret', 'Toplam Ziyaret');
  }

  const rows = customers.map((customer: any) => {
    const row: unknown[] = [
      customer.companyName,
      customer.contactPerson || '',
      customer.phone || '',
      typeof customer.address === 'object' ? customer.address.text : customer.address,
      customer.notes || '',
      format(new Date(customer.createdAt), 'dd/MM/yyyy HH:mm', { locale: tr })
    ];

    if (query.includePriorities === 'true') {
      const priorityLabels: Record<string, string> = {
        LOW: 'Düşük',
        NORMAL: 'Normal', 
        HIGH: 'Yüksek',
        URGENT: 'Acil'
      };
      row.push(priorityLabels[customer.priority] || customer.priority);
    }

    if (query.includeCategories === 'true') {
      row.push(customer.category?.name || '');
    }

    if (query.includeVisitHistory === 'true') {
      const lastVisit = customer.visitHistory?.[0];
      row.push(
        lastVisit ? format(new Date(lastVisit.visitDate), 'dd/MM/yyyy', { locale: tr }) : '',
        customer.visitHistory?.length || 0
      );
    }

    return row;
  });

  // Generate CSV content
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => 
        typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))
          ? `"${cell.replace(/"/g, '""')}"` 
          : cell
      ).join(',')
    )
  ].join('\n');

  // Add BOM for Turkish characters
  const bom = '\uFEFF';
  const csvWithBom = bom + csvContent;

  return new NextResponse(csvWithBom, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="musteriler_${format(new Date(), 'yyyyMMdd_HHmm')}.csv"`
    }
  });
}