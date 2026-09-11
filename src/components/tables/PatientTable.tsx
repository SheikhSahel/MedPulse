'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Patient } from '@/types';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Users,
  Download,
} from 'lucide-react';
import { PatientDetailDialog } from '@/components/cards/PatientDetailDialog';
import { useAppData } from '@/providers/AppDataProvider';
import { useToastStore } from '@/components/ui/toast';
import { exportToCSV } from '@/lib/utils';
import { audit } from '@/lib/audit-log';
import { useAuth } from '@/providers/AuthProvider';
import { PrintableRecord } from '@/components/ui/PrintableRecord';
import { VirtualList } from '@/components/ui/VirtualList';

interface PatientTableProps {
  patients: Patient[];
}

type SortKey = 'name' | 'email' | 'bloodType' | 'status' | 'lastVisit';
type SortDir = 'asc' | 'desc';

export function PatientTable({ patients }: PatientTableProps) {
  const { removePatient, updatePatient } = useAppData();
  const addToast = useToastStore((s) => s.addToast);
  const { user: authUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editPatient, setEditPatient] = useState<Patient | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deletePatient, setDeletePatient] = useState<Patient | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const itemsPerPage = 10;

  const filteredPatients = useMemo(() => {
    let result = patients.filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phone.includes(searchTerm)
    );

    result.sort((a, b) => {
      const aVal = String(a[sortKey]);
      const bVal = String(b[sortKey]);
      return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

    return result;
  }, [searchTerm, patients, sortKey, sortDir]);

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const paginatedPatients = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPatients.slice(start, start + itemsPerPage);
  }, [currentPage, filteredPatients]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortKey }) => {
    if (sortKey !== field) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 ml-1 text-blue-600" />
    ) : (
      <ArrowDown className="w-3 h-3 ml-1 text-blue-600" />
    );
  };

  const handleDeleteConfirm = async () => {
    if (!deletePatient) return;
    await removePatient(deletePatient.id);
    if (authUser) {
      audit.patientDeleted(authUser.uid, authUser.fullName, authUser.role, deletePatient.name);
    }
    addToast({ type: 'success', title: 'Patient removed', message: `${deletePatient.name} has been deleted.` });
    setDeleteOpen(false);
    setDeletePatient(null);
  };

  // Empty state
  if (patients.length === 0) {
    return (
      <Card className="p-12 text-center backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <Users className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">No patients yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Patient records will appear here once added.</p>
      </Card>
    );
  }

  return (
    <>
      <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <div className="p-4 md:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Patients ({filteredPatients.length})
            </h3>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  const exportData = filteredPatients.map((p) => ({
                    Name: p.name,
                    Email: p.email,
                    Phone: p.phone,
                    'Blood Type': p.bloodType,
                    Status: p.status,
                    'Last Visit': p.lastVisit,
                  }));
                  exportToCSV(exportData, `patients-${new Date().toISOString().slice(0, 10)}`);
                  addToast({ type: 'success', title: 'Exported', message: `${filteredPatients.length} patients exported to CSV.` });
                }}
                aria-label="Export patients to CSV"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </Button>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by name, email..."
                  className="pl-10"
                  aria-label="Search patients"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3 mb-4">
            {paginatedPatients.map((patient) => (
              <div
                key={patient.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/40 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{patient.name}</p>
                  <Badge
                    className={
                      patient.status === 'active'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-800'
                    }
                  >
                    {patient.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{patient.email}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{patient.phone}</p>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="outline" onClick={() => { setSelectedPatient(patient); setDialogOpen(true); }}>
                    <Eye className="w-3 h-3 mr-1" /> View
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setEditPatient(patient); setEditOpen(true); }}>
                    <Edit className="w-3 h-3 mr-1" /> Edit
                  </Button>
                  <PrintableRecord patient={patient} />
                  <Button size="sm" variant="destructive" onClick={() => { setDeletePatient(patient); setDeleteOpen(true); }}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table — Virtualized for large datasets */}
          {filteredPatients.length > 50 ? (
            <div className="hidden md:block">
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                {/* Header */}
                <div className="grid grid-cols-[1.5fr_1.5fr_0.8fr_0.8fr_1fr_0.8fr] gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {[
                    { key: 'name' as SortKey, label: 'Name' },
                    { key: 'email' as SortKey, label: 'Email' },
                    { key: 'bloodType' as SortKey, label: 'Blood' },
                    { key: 'status' as SortKey, label: 'Status' },
                    { key: 'lastVisit' as SortKey, label: 'Last Visit' },
                  ].map(({ key, label }) => (
                    <div key={key} className="cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-100 flex items-center" onClick={() => toggleSort(key)}>
                      {label}
                      <SortIcon field={key} />
                    </div>
                  ))}
                  <div className="text-right">Actions</div>
                </div>
                <VirtualList
                  items={filteredPatients}
                  itemHeight={52}
                  containerHeight={Math.min(520, filteredPatients.length * 52)}
                  renderItem={(patient) => (
                    <div className="grid grid-cols-[1.5fr_1.5fr_0.8fr_0.8fr_1fr_0.8fr] gap-2 px-4 py-2 items-center border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm">
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">{patient.name}</span>
                      <span className="text-slate-600 dark:text-slate-400 truncate">{patient.email}</span>
                      <Badge variant="outline" className="text-xs w-fit">{patient.bloodType}</Badge>
                      <Badge className={patient.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs w-fit' : 'bg-gray-100 text-gray-800 text-xs w-fit'}>{patient.status}</Badge>
                      <span className="text-slate-600 dark:text-slate-400 text-xs">{new Date(patient.lastVisit).toLocaleDateString()}</span>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-xs" onClick={() => { setSelectedPatient(patient); setDialogOpen(true); }} aria-label={`View ${patient.name}`}><Eye className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => { setEditPatient(patient); setEditOpen(true); }} aria-label={`Edit ${patient.name}`}><Edit className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => { setDeletePatient(patient); setDeleteOpen(true); }} aria-label={`Delete ${patient.name}`} className="text-red-500 hover:text-red-700"><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  )}
                />
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Showing virtualized view ({filteredPatients.length} patients)</p>
            </div>
          ) : (
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-slate-200 dark:border-slate-700">
                  {[
                    { key: 'name' as SortKey, label: 'Name' },
                    { key: 'email' as SortKey, label: 'Email' },
                    { key: 'bloodType' as SortKey, label: 'Blood Type' },
                    { key: 'status' as SortKey, label: 'Status' },
                    { key: 'lastVisit' as SortKey, label: 'Last Visit' },
                  ].map(({ key, label }) => (
                    <TableHead
                      key={key}
                      className="text-slate-600 dark:text-slate-400 cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                      onClick={() => toggleSort(key)}
                    >
                      <span className="flex items-center">
                        {label}
                        <SortIcon field={key} />
                      </span>
                    </TableHead>
                  ))}
                  <TableHead className="text-right text-slate-600 dark:text-slate-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedPatients.map((patient) => (
                  <TableRow
                    key={patient.id}
                    className="border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                      {patient.name}
                    </TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400">
                      {patient.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{patient.bloodType}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          patient.status === 'active'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                        }
                      >
                        {patient.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400">
                      {new Date(patient.lastVisit).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-xs" onClick={() => { setSelectedPatient(patient); setDialogOpen(true); }} title="View patient details" aria-label={`View ${patient.name}`}>
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => { setEditPatient(patient); setEditOpen(true); }} title="Edit patient" aria-label={`Edit ${patient.name}`}>
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => { setDeletePatient(patient); setDeleteOpen(true); }} title="Delete patient" aria-label={`Delete ${patient.name}`} className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}

          {/* No search results */}
          {filteredPatients.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No patients match &quot;{searchTerm}&quot;</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredPatients.length)} of{' '}
                {filteredPatients.length}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} aria-label="Previous page">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="flex items-center gap-2 px-3 py-1 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} aria-label="Next page">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* View Dialog */}
      <PatientDetailDialog
        patient={selectedPatient}
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setSelectedPatient(null); }}
      />

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Patient</DialogTitle>
            <DialogDescription>Update {editPatient?.name}&apos;s information.</DialogDescription>
          </DialogHeader>
          {editPatient && (
            <EditPatientForm
              patient={editPatient}
              onSave={async (updates) => {
                await updatePatient(editPatient.id, updates);
                if (authUser) {
                  audit.patientUpdated(authUser.uid, authUser.fullName, authUser.role, editPatient.name);
                }
                addToast({ type: 'success', title: 'Patient updated', message: `${editPatient.name}'s record has been saved.` });
                setEditOpen(false);
              }}
              onCancel={() => setEditOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Patient</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {deletePatient?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const patientEditSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Phone must be at least 7 characters'),
  bloodType: z.string().min(1, 'Blood type is required'),
});

type PatientEditData = z.infer<typeof patientEditSchema>;

// Inline edit form with validation
function EditPatientForm({
  patient,
  onSave,
  onCancel,
}: {
  patient: Patient;
  onSave: (updates: Partial<Patient>) => void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientEditData>({
    resolver: zodResolver(patientEditSchema),
    defaultValues: {
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      bloodType: patient.bloodType,
    },
  });

  const fieldError = (field: keyof PatientEditData) => {
    if (errors[field]) {
      return (
        <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">{errors[field]?.message}</p>
      );
    }
    return null;
  };

  return (
    <form onSubmit={handleSubmit((data) => onSave(data))} className="space-y-4 mt-2">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Full Name</label>
        <Input {...register('name')} aria-invalid={!!errors.name} />
        {fieldError('name')}
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</label>
        <Input type="email" {...register('email')} aria-invalid={!!errors.email} />
        {fieldError('email')}
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone</label>
        <Input {...register('phone')} aria-invalid={!!errors.phone} />
        {fieldError('phone')}
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Blood Type</label>
        <Input {...register('bloodType')} aria-invalid={!!errors.bloodType} />
        {fieldError('bloodType')}
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" className="flex-1">Save Changes</Button>
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
