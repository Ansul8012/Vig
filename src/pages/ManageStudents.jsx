import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Users, Eye, Ban, RotateCcw, X, BookOpen, Mail, GraduationCap, CreditCard, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import useStudentStore from '@/store/studentStore';
import { toast } from 'sonner';

const ManageStudents = () => {
  const navigate = useNavigate();
  const { students, fetchStudents, deactivateStudent, reactivateStudent, isLoading } = useStudentStore();
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [confirm, setConfirm] = useState(null); // { student, action: 'deactivate' | 'reactivate' }

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const filtered = students.filter((s) =>
    s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    s.studentId?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  const isActive = (s) => (s.status ? s.status === 'active' : s.isActive !== false);

  const runAction = async () => {
    if (!confirm) return;
    const id = confirm.student._id || confirm.student.id;
    try {
      if (confirm.action === 'deactivate') {
        await deactivateStudent(id);
        toast.success(`Access revoked for ${confirm.student.fullName}`);
      } else {
        await reactivateStudent(id);
        toast.success(`${confirm.student.fullName} reactivated`);
      }
      if ((selectedStudent?._id || selectedStudent?.id) === id) setSelectedStudent(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed');
    }
    setConfirm(null);
  };

  return (
    <div className="min-h-screen px-4 pb-12 pt-24">
      <div className="container mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-6 flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>
              <ArrowLeft className="mr-1 h-4 w-4" /> Dashboard
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Student Records</h1>
            <span className="rounded-full bg-muted/50 px-2.5 py-0.5 text-xs text-muted-foreground">{students.length} students</span>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, ID, or email..." className="bg-muted/30 pl-10 border-border/50" />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="space-y-3">
              {filtered.map((student, i) => {
                const active = isActive(student);
                return (
                  <motion.div key={student._id || student.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="glass-card flex items-center gap-4 p-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${active ? 'bg-primary/10 text-primary' : 'bg-muted/50 text-muted-foreground'}`}>
                      {student.fullName?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-foreground">{student.fullName}</h3>
                        {!active && <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">Inactive</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{student.studentId} • {student.course}</p>
                    </div>
                    <div className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">
                      <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {student.issuedBooksCount ?? student.issuedBooks?.length ?? 0} issued</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(student)} className="text-primary hover:bg-primary/10">
                        <Eye className="h-4 w-4" />
                      </Button>
                      {active ? (
                        <Button variant="ghost" size="sm" onClick={() => setConfirm({ student, action: 'deactivate' })} className="text-destructive hover:bg-destructive/10">
                          <Ban className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => setConfirm({ student, action: 'reactivate' })} className="text-success hover:bg-success/10">
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              {filtered.length === 0 && (
                <div className="py-12 text-center">
                  <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No students found</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedStudent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm" onClick={() => setSelectedStudent(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="glass-card glow w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Student Details</h2>
                <button onClick={() => setSelectedStudent(null)} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
              </div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
                  {selectedStudent.fullName?.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{selectedStudent.fullName}</h3>
                  <p className="text-sm text-muted-foreground">{selectedStudent.studentId}</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { icon: Mail, label: 'Email', value: selectedStudent.email },
                  { icon: GraduationCap, label: 'Course', value: selectedStudent.course },
                  { icon: CreditCard, label: 'Completion Year', value: selectedStudent.completionYear },
                  { icon: BookOpen, label: 'Books Issued', value: selectedStudent.issuedBooksCount ?? selectedStudent.issuedBooks?.length ?? 0 },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3 rounded-lg bg-muted/20 p-3">
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium text-foreground">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <Button variant="outline" onClick={() => setSelectedStudent(null)} className="flex-1 border-border/50">Close</Button>
                {isActive(selectedStudent) ? (
                  <Button variant="outline" onClick={() => setConfirm({ student: selectedStudent, action: 'deactivate' })} className="flex-1 border-destructive/50 text-destructive hover:bg-destructive/10">
                    <Ban className="mr-2 h-4 w-4" /> Deactivate
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setConfirm({ student: selectedStudent, action: 'reactivate' })} className="flex-1 border-success/50 text-success hover:bg-success/10">
                    <RotateCcw className="mr-2 h-4 w-4" /> Reactivate
                  </Button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm" onClick={() => setConfirm(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="glass-card glow w-full max-w-sm p-6 text-center" onClick={(e) => e.stopPropagation()}>
              <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${confirm.action === 'deactivate' ? 'bg-destructive/10' : 'bg-success/10'}`}>
                {confirm.action === 'deactivate' ? <AlertTriangle className="h-7 w-7 text-destructive" /> : <RotateCcw className="h-7 w-7 text-success" />}
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                {confirm.action === 'deactivate' ? 'Deactivate access?' : 'Reactivate access?'}
              </h3>
              <p className="mb-6 text-sm text-muted-foreground">
                {confirm.action === 'deactivate' ? 'Revoke access for ' : 'Restore access for '}
                <strong className="text-foreground">{confirm.student.fullName}</strong>?
              </p>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setConfirm(null)} className="flex-1 border-border/50">Cancel</Button>
                <Button onClick={runAction} className={`flex-1 ${confirm.action === 'deactivate' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : 'bg-success text-success-foreground hover:bg-success/90'}`}>
                  {confirm.action === 'deactivate' ? <><Ban className="mr-2 h-4 w-4" /> Deactivate</> : <><RotateCcw className="mr-2 h-4 w-4" /> Reactivate</>}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageStudents;
