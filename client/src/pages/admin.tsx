import { useStore, UserRole } from "@/lib/store";
import { useLocation } from "wouter";
import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Users, UserCheck, UserX, Plus, Pencil, Trash2, GraduationCap, Upload, Camera, FileSpreadsheet, Loader2, Ban, RotateCcw } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import * as XLSX from "xlsx";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function AdminDashboard() {
  const [location, setLocation] = useLocation();
  const { currentUser, users, alumni, approveUser, rejectUser, toggleUserAccess, addAlumni, updateAlumni, deleteAlumni } = useStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Create Alumni Form State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newAlumni, setNewAlumni] = useState({
    name: "",
    batch: "",
    city: "",
    company: "",
    role: "",
    linkedinUrl: "",
    contactEmail: "",
    contactNumber: "",
    avatar: ""
  });

  // Edit Alumni Form State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<any>(null);

  // Redirect if not admin
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      setLocation('/');
    }
  }, [currentUser, setLocation]);

  if (!currentUser) return null;

  const pendingUsers = users.filter(u => u.status === 'pending');
  const studentUsers = users.filter(u => u.status === 'approved' && u.role === 'student');

  const handleAddAlumni = (e: React.FormEvent) => {
    e.preventDefault();
    addAlumni(newAlumni);
    setIsAddOpen(false);
    setNewAlumni({ 
      name: "", batch: "", city: "", company: "", role: "", 
      linkedinUrl: "", contactEmail: "", contactNumber: "", avatar: "" 
    });
    toast({
      title: "Alumni added",
      description: `${newAlumni.name} has been added to the directory.`
    });
  };

  const handleUpdateAlumni = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlumni) return;
    
    // Basic URL validation
    if (editingAlumni.linkedinUrl && !editingAlumni.linkedinUrl.startsWith('http')) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "LinkedIn URL must start with http:// or https://"
      });
      return;
    }

    updateAlumni(editingAlumni.id, editingAlumni);
    setIsEditOpen(false);
    setEditingAlumni(null);
    toast({
      title: "Alumni updated",
      description: "Records have been refreshed successfully."
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isEdit) {
          setEditingAlumni((prev: any) => ({ ...prev, avatar: reader.result as string }));
        } else {
          setNewAlumni(prev => ({ ...prev, avatar: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        let count = 0;
        jsonData.forEach((row: any) => {
          if (row.Name || row.name) {
            addAlumni({
              name: row.Name || row.name || "Unknown",
              batch: String(row.Batch || row.batch || "2024"),
              city: row.City || row.city || "Not Specified",
              company: row.Company || row.company || "Not Specified",
              role: row.Role || row.role || "Not Specified",
              linkedinUrl: row.LinkedIn || row.linkedin || "",
              contactEmail: row.Email || row.email || "",
              contactNumber: String(row.Phone || row.phone || row.Contact || ""),
              avatar: ""
            });
            count++;
          }
        });

        toast({
          title: "Import Successful",
          description: `Successfully imported ${count} alumni records from Excel.`
        });
      } catch (error) {
        console.error("Excel parsing error:", error);
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: "There was an error parsing the Excel file. Please ensure it's a valid .xlsx or .xls file."
        });
      } finally {
        setIsUploading(false);
        if (excelInputRef.current) excelInputRef.current.value = "";
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleToggleAccess = (user: any) => {
    toggleUserAccess(user.id);
    toast({
      title: user.isActive ? "Access Revoked" : "Access Restored",
      description: `${user.name}'s access has been ${user.isActive ? 'revoked' : 'restored'}.`
    });
  };

  const openEditDialog = (alum: any) => {
    setEditingAlumni({ ...alum });
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Manage users, approvals, and the alumni directory.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alumni</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alumni.length}</div>
            <p className="text-xs text-muted-foreground">+2 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentUsers.filter(u => u.isActive).length}</div>
            <p className="text-xs text-muted-foreground">Total registered students</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{pendingUsers.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="approvals" className="w-full">
        <TabsList>
          <TabsTrigger value="approvals">Pending Approvals {pendingUsers.length > 0 && `(${pendingUsers.length})`}</TabsTrigger>
          <TabsTrigger value="alumni">Manage Alumni</TabsTrigger>
          <TabsTrigger value="students">All Students</TabsTrigger>
        </TabsList>
        
        <TabsContent value="approvals" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Registrations</CardTitle>
              <CardDescription>Review and approve new student account requests.</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingUsers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No pending approvals.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Enrollment</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.enrollmentNumber}</TableCell>
                        <TableCell>{user.course}, {user.graduationYear}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button size="sm" variant="outline" className="text-green-600 hover:text-green-700" onClick={() => approveUser(user.id)}>
                            <UserCheck className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => rejectUser(user.id)}>
                            <UserX className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alumni" className="space-y-4 mt-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="text-lg font-bold">Alumni Database</h3>
            <div className="flex items-center gap-2">
              <input 
                type="file" 
                ref={excelInputRef} 
                className="hidden" 
                accept=".xlsx, .xls" 
                onChange={handleExcelUpload} 
              />
              <Button 
                variant="outline" 
                onClick={() => excelInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 mr-2 text-green-600" />}
                Import Excel
              </Button>

              <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" /> Add Alumni
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                  <form onSubmit={handleAddAlumni}>
                    <DialogHeader>
                      <DialogTitle>Add New Alumni</DialogTitle>
                      <DialogDescription>
                        Enter the details of the alumni to add to the directory.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                          <Avatar className="h-24 w-24 border-2 border-primary/20">
                            <AvatarImage src={newAlumni.avatar} />
                            <AvatarFallback><Camera className="h-8 w-8 text-muted-foreground" /></AvatarFallback>
                          </Avatar>
                          <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Upload className="h-6 w-6 text-white" />
                          </div>
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e)} />
                        <Label className="text-xs text-muted-foreground">Click to upload profile photo</Label>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input id="name" value={newAlumni.name} onChange={e => setNewAlumni({...newAlumni, name: e.target.value})} placeholder="John Doe" required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="batch">Graduation Batch</Label>
                          <Input id="batch" value={newAlumni.batch} onChange={e => setNewAlumni({...newAlumni, batch: e.target.value})} placeholder="2020" required />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="company">Current Company</Label>
                          <Input id="company" value={newAlumni.company} onChange={e => setNewAlumni({...newAlumni, company: e.target.value})} placeholder="e.g. Google" required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role">Job Role</Label>
                          <Input id="role" value={newAlumni.role} onChange={e => setNewAlumni({...newAlumni, role: e.target.value})} placeholder="e.g. Software Engineer" required />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input id="city" value={newAlumni.city} onChange={e => setNewAlumni({...newAlumni, city: e.target.value})} placeholder="e.g. New York" required />
                      </div>

                      <div className="space-y-4 pt-2 border-t">
                        <h4 className="text-sm font-semibold">Contact Information</h4>
                        <div className="space-y-2">
                          <Label htmlFor="email">Professional Email</Label>
                          <Input id="email" type="email" value={newAlumni.contactEmail} onChange={e => setNewAlumni({...newAlumni, contactEmail: e.target.value})} placeholder="alumni@example.com" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Contact Number</Label>
                          <Input id="phone" value={newAlumni.contactNumber} onChange={e => setNewAlumni({...newAlumni, contactNumber: e.target.value})} placeholder="+1 123-456-7890" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="linkedin">LinkedIn Profile URL</Label>
                          <Input id="linkedin" value={newAlumni.linkedinUrl} onChange={e => setNewAlumni({...newAlumni, linkedinUrl: e.target.value})} placeholder="https://linkedin.com/in/username" />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                      <Button type="submit">Add Alumni</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alumni.map((alum) => (
                    <TableRow key={alum.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={alum.avatar} />
                            <AvatarFallback>{alum.name[0]}</AvatarFallback>
                          </Avatar>
                          {alum.name}
                        </div>
                      </TableCell>
                      <TableCell>{alum.batch}</TableCell>
                      <TableCell>{alum.company}</TableCell>
                      <TableCell>{alum.role}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => openEditDialog(alum)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteAlumni(alum.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="students" className="mt-6">
           <Card>
            <CardHeader>
              <CardTitle>Registered Students</CardTitle>
            </CardHeader>
            <CardContent>
               <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.course}</TableCell>
                        <TableCell>{user.graduationYear}</TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? "default" : "destructive"}>
                            {user.isActive ? "Active" : "Revoked"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant={user.isActive ? "destructive" : "outline"} className="gap-2">
                                {user.isActive ? (
                                  <>
                                    <Ban className="h-4 w-4" /> Revoke
                                  </>
                                ) : (
                                  <>
                                    <RotateCcw className="h-4 w-4" /> Restore
                                  </>
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {user.isActive ? "Revoke Access?" : "Restore Access?"}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to {user.isActive ? "revoke" : "restore"} access for {user.name}?
                                  {user.isActive 
                                    ? " They will no longer be able to log in to the portal." 
                                    : " They will be able to log in to the portal again."}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleToggleAccess(user)}>
                                  Confirm
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
            </CardContent>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Alumni Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          {editingAlumni && (
            <form onSubmit={handleUpdateAlumni}>
              <DialogHeader>
                <DialogTitle>Edit Alumni Records</DialogTitle>
                <DialogDescription>
                  Update the profile information for {editingAlumni.name}.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative group cursor-pointer" onClick={() => editFileInputRef.current?.click()}>
                    <Avatar className="h-24 w-24 border-2 border-primary/20">
                      <AvatarImage src={editingAlumni.avatar} />
                      <AvatarFallback><Camera className="h-8 w-8 text-muted-foreground" /></AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <input type="file" ref={editFileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, true)} />
                  <Label className="text-xs text-muted-foreground">Click to change profile photo</Label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">Full Name</Label>
                    <Input id="edit-name" value={editingAlumni.name} onChange={e => setEditingAlumni({...editingAlumni, name: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-batch">Batch</Label>
                    <Input id="edit-batch" value={editingAlumni.batch} onChange={e => setEditingAlumni({...editingAlumni, batch: e.target.value})} required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-company">Company</Label>
                    <Input id="edit-company" value={editingAlumni.company} onChange={e => setEditingAlumni({...editingAlumni, company: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-role">Role</Label>
                    <Input id="edit-role" value={editingAlumni.role} onChange={e => setEditingAlumni({...editingAlumni, role: e.target.value})} required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-city">City</Label>
                  <Input id="edit-city" value={editingAlumni.city} onChange={e => setEditingAlumni({...editingAlumni, city: e.target.value})} required />
                </div>

                <div className="space-y-4 pt-2 border-t">
                  <h4 className="text-sm font-semibold text-primary">Contact & Social</h4>
                  <div className="space-y-2">
                    <Label htmlFor="edit-email">Email</Label>
                    <Input id="edit-email" type="email" value={editingAlumni.contactEmail} onChange={e => setEditingAlumni({...editingAlumni, contactEmail: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-phone">Phone</Label>
                    <Input id="edit-phone" value={editingAlumni.contactNumber} onChange={e => setEditingAlumni({...editingAlumni, contactNumber: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-linkedin">LinkedIn URL</Label>
                    <Input id="edit-linkedin" value={editingAlumni.linkedinUrl} onChange={e => setEditingAlumni({...editingAlumni, linkedinUrl: e.target.value})} placeholder="https://linkedin.com/in/..." />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
