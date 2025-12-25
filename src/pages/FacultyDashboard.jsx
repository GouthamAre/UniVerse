import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Drawer, AppBar, Toolbar, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText, CssBaseline, IconButton, Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Card, CardContent, CardActions, Button, Divider, CircularProgress, Modal, Fab, TextField, Avatar, Badge } from '@mui/material';
import { Menu as MenuIcon, Dashboard as DashboardIcon, School as SchoolIcon, Grade as GradeIcon, AccountCircle as AccountCircleIcon, Logout as LogoutIcon, Assignment, Announcement, Add as AddIcon, Close as CloseIcon, People as PeopleIcon, ArrowBack as ArrowBackIcon, Edit as EditIcon, CameraAlt as CameraAltIcon } from '@mui/icons-material';
import { Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, storage } from '../firebase';
import { collection, getDocs, query, where, addDoc, serverTimestamp, orderBy, doc, updateDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { styled } from '@mui/material/styles';

const drawerWidth = 240;

const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    borderRadius: '24px',
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    '&:hover': {
        transform: 'translateY(-6px)',
        boxShadow: `0 16px 40px -12px rgba(0, 0, 0, 0.2)`,
    }
}));

const ModalBox = styled(Box)(({ theme }) => ({
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '90%',
    maxWidth: 700,
    background: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(15px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '24px',
    boxShadow: '0 16px 40px -12px rgba(0,0,0,0.3)',
    padding: theme.spacing(4),
}));

const SummaryCard = ({ title, value, icon }) => (
  <StyledPaper sx={{ p: 3, justifyContent: 'center', alignItems: 'center' }}>
    {icon}
    <Typography variant="h4" component="p" sx={{ mt: 2, fontWeight: 'bold', color: 'primary.main' }}>{value}</Typography>
    <Typography color="text.secondary" sx={{ fontWeight: 500 }}>{title}</Typography>
  </StyledPaper>
);

const FacultyDashboardHome = ({ courses }) => {
    const totalStudents = courses.reduce((acc, course) => acc + (course.students?.length || 0), 0);
    return (
        <Grid container spacing={4}>
            <Grid item xs={12} md={6}><SummaryCard title="Courses Teaching" value={courses.length} icon={<SchoolIcon sx={{ fontSize: 48, color: 'primary.dark' }} />} /></Grid>
            <Grid item xs={12} md={6}><SummaryCard title="Total Students" value={totalStudents} icon={<PeopleIcon sx={{ fontSize: 48, color: 'primary.dark' }} />} /></Grid>
        </Grid>
    );
};

const FacultyCourses = ({ courses }) => {
    const navigate = useNavigate();
    return (
        <Grid container spacing={4}>
            {courses.map(course => (
                <Grid item xs={12} md={6} key={course.id}>
                    <StyledPaper sx={{cursor: 'pointer'}} onClick={() => navigate(`/my-courses/${course.id}`)}>
                        <CardContent>
                            <Typography variant="h5" component="div" gutterBottom sx={{fontWeight: 'bold'}}>{course.name}</Typography>
                            <Typography color="text.secondary" sx={{ mb: 2 }}>{course.id}</Typography>
                            <Divider sx={{mb: 2}} />
                            <Typography variant="h6" gutterBottom>Enrolled Students: {course.students?.length || 0}</Typography>
                        </CardContent>
                    </StyledPaper>
                </Grid>
            ))}
        </Grid>
    );
};

const CourseDetail = ({ courses, handleOpenAssignmentModal, assignments, fetchAssignmentsForCourse, handleOpenGradingModal }) => {
    const { courseId } = useParams();
    const [course, setCourse] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const currentCourse = courses.find(c => c.id === courseId);
        if (currentCourse) {
            setCourse(currentCourse);
            fetchAssignmentsForCourse(courseId);
        } else if (courses.length > 0) {
            navigate('/my-courses');
        }
    }, [courseId, courses, fetchAssignmentsForCourse, navigate]);

    if (!course) return <Box sx={{display:'flex', justifyContent:'center', alignItems:'center', height: '50vh'}}><CircularProgress /></Box>;

    return (
        <StyledPaper>
            <Box sx={{display: 'flex', alignItems: 'center', mb: 3}}>
                <IconButton onClick={() => navigate('/my-courses')} sx={{mr: 2}}><ArrowBackIcon /></IconButton>
                <Typography variant="h4" sx={{ color: '#212121', fontWeight: 600 }}>{course.name}</Typography>
            </Box>
            <Grid container spacing={4}>
                <Grid item xs={12} md={7}>
                    <Typography variant="h6" gutterBottom>Assignments</Typography>
                    <TableContainer component={Paper} elevation={0} sx={{background: 'transparent'}}>
                        <Table><TableHead><TableRow><TableCell>Name</TableCell><TableCell>Due Date</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
                            <TableBody>{assignments.map(ass => (
                                <TableRow key={ass.id}>
                                    <TableCell>{ass.name}</TableCell>
                                    <TableCell>{ass.dueDate}</TableCell>
                                    <TableCell align="right">
                                        <Button variant="outlined" size="small" onClick={() => handleOpenGradingModal(ass, course.students)}>Grade</Button>
                                    </TableCell>
                                </TableRow>
                            ))}</TableBody>
                        </Table>
                    </TableContainer>
                     <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenAssignmentModal(course.id)} sx={{mt: 2}}>Add Assignment</Button>
                </Grid>
                <Grid item xs={12} md={5}>
                    <Typography variant="h6" gutterBottom>Enrolled Students ({course.students?.length || 0})</Typography>
                     <List dense sx={{maxHeight: 400, overflow: 'auto', p: 0}}>{(course.students || []).map(student => (
                        <ListItem key={student.id} disablePadding><ListItemText primary={student.name} secondary={student.email} /></ListItem>
                    ))}</List>
                </Grid>
            </Grid>
        </StyledPaper>
    );
};

const FacultyAnnouncements = ({ announcements, handleAddAnnouncement }) => {
    const [modalOpen, setModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const handleOpen = () => setModalOpen(true);
    const handleClose = () => {
        setModalOpen(false);
        setTitle('');
        setContent('');
    }
    const handleSave = () => {
        if(title && content) {
            handleAddAnnouncement({ title, content });
            handleClose();
        }
    }

    return (
        <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ color: '#212121', fontWeight: 600 }}>Announcements</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpen}>New Announcement</Button>
            </Box>
            <StyledPaper>
                 <List>{announcements.map(ann => (
                     <ListItem key={ann.id} divider>
                        <ListItemText 
                            primary={ann.title} 
                            secondary={`${new Date(ann.date.seconds * 1000).toLocaleString()} - ${ann.content}`}
                            primaryTypographyProps={{fontWeight: 'bold'}}
                        />
                     </ListItem>
                 ))}</List>
            </StyledPaper>
            <Modal open={modalOpen} onClose={handleClose}>
              <ModalBox>
                  <Typography variant="h5" component="h2" sx={{mb: 3}}>New Announcement</Typography>
                  <TextField fullWidth label="Title" value={title} onChange={e => setTitle(e.target.value)} sx={{mb: 2}} />
                  <TextField fullWidth multiline rows={4} label="Content" value={content} onChange={e => setContent(e.target.value)} sx={{mb: 3}} />
                  <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
                      <Button onClick={handleClose} sx={{mr: 1}}>Cancel</Button>
                      <Button variant="contained" onClick={handleSave}>Post</Button>
                  </Box>
              </ModalBox>
            </Modal>
        </>
    )
}

const GradingModal = ({ open, onClose, assignment, students, onSave }) => {
    const [grades, setGrades] = useState({});

    useEffect(() => {
        const initialGrades = {};
        if (assignment && students) {
            students.forEach(student => {
                initialGrades[student.id] = assignment.grades?.[student.id] || '';
            });
        }
        setGrades(initialGrades);
    }, [assignment, students]);

    const handleGradeChange = (studentId, grade) => {
        setGrades(prev => ({...prev, [studentId]: grade }));
    };

    const handleSave = () => {
        onSave(assignment.id, grades);
    };

    if(!assignment) return null;

    return (
        <Modal open={open} onClose={onClose}>
            <ModalBox>
                <Typography variant="h5" component="h2" sx={{mb: 3}}>Grade: {assignment.name}</Typography>
                <TableContainer component={Paper} sx={{maxHeight: 400, overflowY: 'auto', background: 'transparent'}}>
                    <Table stickyHeader><TableHead><TableRow><TableCell>Student Name</TableCell><TableCell>Student Email</TableCell><TableCell align="right">Grade (%)</TableCell></TableRow></TableHead>
                        <TableBody>
                            {(students || []).map(student => (
                                <TableRow key={student.id}>
                                    <TableCell>{student.name}</TableCell>
                                    <TableCell>{student.email}</TableCell>
                                    <TableCell align="right">
                                        <TextField 
                                            variant="outlined" 
                                            size="small" 
                                            value={grades[student.id] || ''} 
                                            onChange={(e) => handleGradeChange(student.id, e.target.value)} 
                                            sx={{width: 100}}
                                            type="number"/>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Box sx={{display: 'flex', justifyContent: 'flex-end', mt: 3}}>
                    <Button onClick={onClose} sx={{mr: 1}}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave}>Save Grades</Button>
                </Box>
            </ModalBox>
        </Modal>
    )
}

const FacultyProfile = ({ facultyData, facultyDocId, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(facultyData?.name || '');
    const [profileImageFile, setProfileImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(facultyData?.photoURL || null);
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        setEditedName(facultyData?.name || '');
        setPreviewUrl(facultyData?.photoURL || null);
    }, [facultyData]);

    const handleEdit = () => setIsEditing(true);
    const handleCancel = () => {
        setIsEditing(false);
        setEditedName(facultyData?.name || '');
        setProfileImageFile(null);
        setPreviewUrl(facultyData?.photoURL || null);
    };

    const handleSave = async () => {
        if (!facultyDocId) return;
        setIsSaving(true);
        try {
            await onProfileUpdate(editedName, profileImageFile);
            setIsEditing(false);
        } catch (error) {
            console.error("Error saving profile: ", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            const file = e.target.files[0];
            setProfileImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    return (
        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', pt: 4 }}>
            <Card sx={{ background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: '24px', minWidth: 500, maxWidth: 600, boxShadow: '0 16px 40px -12px rgba(0,0,0,0.2)' }}>
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                    <Badge overlap="circular" anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} badgeContent={ isEditing && ( <IconButton size="small" sx={{ background: 'white', '&:hover': {background: '#f0f0f0'} }} onClick={() => fileInputRef.current.click()}><CameraAltIcon fontSize="small" /></IconButton> )}>
                         <Avatar sx={{ width: 120, height: 120, margin: '0 auto 20px', bgcolor: 'primary.main', fontSize: '4rem', boxShadow: '0 0 20px #2962ff' }} src={previewUrl}>
                            {!previewUrl && (facultyData?.name ? facultyData.name.charAt(0) : 'F')}
                        </Avatar>
                    </Badge>
                    <input type="file" hidden ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
                    {isEditing ? (
                        <TextField fullWidth label="Full Name" value={editedName} onChange={(e) => setEditedName(e.target.value)} variant="outlined" sx={{ mb: 2 }}/>
                    ) : (
                        <Typography variant="h4" component="div" gutterBottom sx={{ fontWeight: 'bold' }}>{facultyData?.name || 'Faculty Name'}</Typography>
                    )}
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>{facultyData?.department || 'Department'}</Typography>
                    <Typography variant="body1" color="text.secondary">{facultyData?.email || 'faculty.email@university.edu'}</Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'center', paddingBottom: 3 }}>
                    {isEditing ? (
                        <Box>
                            <Button onClick={handleCancel} sx={{ mr: 1 }}>Cancel</Button>
                            <Button onClick={handleSave} variant="contained" disabled={isSaving}>{isSaving ? <CircularProgress size={24} /> : 'Save'}</Button>
                        </Box>
                    ) : (
                        <Button variant="contained" onClick={handleEdit} startIcon={<EditIcon />}>Edit Profile</Button>
                    )}
                </CardActions>
            </Card>
        </Box>
    );
};

function FacultyDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [facultyData, setFacultyData] = useState(null);
  const [facultyDocId, setFacultyDocId] = useState(null);
  const [courses, setCourses] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [assignmentName, setAssignmentName] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [gradingModalOpen, setGradingModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [studentsForGrading, setStudentsForGrading] = useState([]);
  
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fetchFacultyData = useCallback(async (force = false) => {
    if (!currentUser) { setLoading(false); return; };
    if (!force && facultyData) { setLoading(false); return; }
    try {
      setLoading(true);

      const facultyQuery = query(collection(db, "faculty"), where("email", "==", currentUser.email));
      const facultySnapshot = await getDocs(facultyQuery);
      if (!facultySnapshot.empty) {
          const docSnap = facultySnapshot.docs[0];
          setFacultyData(docSnap.data());
          setFacultyDocId(docSnap.id);
      }

      const coursesQuery = query(collection(db, "courses"), where("instructorId", "==", currentUser.uid));
      const coursesSnapshot = await getDocs(coursesQuery);
      const facultyCourses = coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const coursesWithStudents = await Promise.all(
          facultyCourses.map(async (course) => {
              const studentsQuery = query(collection(db, "students"), where("coursesEnrolled", "array-contains", course.id));
              const studentsSnapshot = await getDocs(studentsQuery);
              const enrolledStudents = studentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
              return { ...course, students: enrolledStudents };
          })
      );
      setCourses(coursesWithStudents);

      const announcementsQuery = query(collection(db, "announcements"), orderBy("date", "desc"));
      const announcementsSnapshot = await getDocs(announcementsQuery);
      setAnnouncements(announcementsSnapshot.docs.map(doc => ({id: doc.id, ...doc.data()})));

    } catch (error) { console.error("Error fetching faculty data:", error);
    } finally { setLoading(false); }
  }, [currentUser, facultyData]);

  const fetchAssignmentsForCourse = useCallback(async (courseId) => {
    try {
        const q = query(collection(db, "assignments"), where("courseId", "==", courseId));
        const snapshot = await getDocs(q);
        setAssignments(snapshot.docs.map(doc => ({id: doc.id, ...doc.data()})));
    } catch (error) {
        console.error("Error fetching assignments: ", error);
    }
  }, []);
  
  useEffect(() => { fetchFacultyData(); }, [currentUser, fetchFacultyData]);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleLogout = async () => { try { await logout(); navigate('/login'); } catch (error) { console.error("Error signing out: ", error); } };

  const handleOpenAssignmentModal = (courseId) => {
    setSelectedCourseId(courseId);
    setAssignmentModalOpen(true);
  };
  const handleCloseAssignmentModal = () => {
    setAssignmentModalOpen(false); setSelectedCourseId(null); setAssignmentName(''); setDueDate('');
  };
  const handleAddAssignment = async () => {
    if (!assignmentName || !dueDate || !selectedCourseId) return;
    try {
        await addDoc(collection(db, "assignments"), { courseId: selectedCourseId, name: assignmentName, dueDate: dueDate, createdAt: serverTimestamp() });
        fetchAssignmentsForCourse(selectedCourseId);
        handleCloseAssignmentModal();
    } catch (error) { console.error("Error adding assignment: ", error); }
  };

  const handleAddAnnouncement = async (announcementData) => {
      try {
          await addDoc(collection(db, "announcements"), { ...announcementData, authorId: currentUser.uid, date: serverTimestamp() });
          fetchFacultyData(true);
      } catch (error) { console.error("Error adding announcement: ", error); }
  }

  const handleOpenGradingModal = (assignment, students) => {
      setSelectedAssignment(assignment);
      setStudentsForGrading(students);
      setGradingModalOpen(true);
  }
  const handleCloseGradingModal = () => setGradingModalOpen(false);
  
  const handleSaveGrades = async (assignmentId, newGrades) => {
    const assignmentRef = doc(db, "assignments", assignmentId);
    try {
        const assignmentSnap = await getDoc(assignmentRef);
        const existingGrades = assignmentSnap.data().grades || {};
        
        const gradesToSave = {};
        for (const studentId in newGrades) {
            if (newGrades[studentId] !== '') {
                gradesToSave[studentId] = newGrades[studentId];
            }
        }

        await updateDoc(assignmentRef, { grades: { ...existingGrades, ...gradesToSave } });
        
        if(selectedAssignment) {
            fetchAssignmentsForCourse(selectedAssignment.courseId);
        }

        handleCloseGradingModal();
    } catch (error) {
        console.error("Error saving grades: ", error);
    }
  }
  
  const handleUpdateProfile = async (newName, imageFile) => {
      if (!facultyDocId) throw new Error("Faculty document ID not found.");
      const updateData = {};
      if (newName !== facultyData.name) {
          updateData.name = newName;
      }
      if (imageFile) {
          const imageRef = ref(storage, `profile_images/faculty/${currentUser.uid}/${imageFile.name}`);
          const snapshot = await uploadBytes(imageRef, imageFile);
          const photoURL = await getDownloadURL(snapshot.ref);
          updateData.photoURL = photoURL;
      }
      if (Object.keys(updateData).length > 0) {
          const facultyRef = doc(db, "faculty", facultyDocId);
          await updateDoc(facultyRef, updateData);
          await fetchFacultyData(true);
      }
  }

  const drawerItems = [
      { text: 'Dashboard', icon: <DashboardIcon />, path: '/' }, 
      { text: 'My Courses', icon: <SchoolIcon />, path: '/my-courses' }, 
      { text: 'Announcements', icon: <Announcement />, path: '/announcements' }, 
      { text: 'Profile', icon: <AccountCircleIcon />, path: '/profile' }
  ];

  const drawer = (
    <div style={{background: 'transparent'}}>
      <Toolbar />
      <List>{drawerItems.map((item) => (
          <ListItemButton component={Link} to={item.path} key={item.text} selected={location.pathname.startsWith(item.path)} sx={{ m: 1, borderRadius: '8px', '&.Mui-selected': { background: 'rgba(41, 98, 255, 0.1)', boxShadow: `inset 0 0 8px rgba(41, 98, 255, 0.4)`, '&:hover': { background: 'rgba(41, 98, 255, 0.15)' } } }}>
            <ListItemIcon sx={{color: '#212121'}}>{item.icon}</ListItemIcon><ListItemText primary={item.text} />
          </ListItemButton>
        ))}<ListItemButton onClick={handleLogout} sx={{m: 1, borderRadius: '8px'}}><ListItemIcon sx={{color: '#212121'}}><LogoutIcon /></ListItemIcon><ListItemText primary="Logout" /></ListItemButton>
      </List>
    </div>
  );

  if (loading) { return ( <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)` }}><CircularProgress color="inherit"/></Box> );}

  return (
    <Box sx={{ display: 'flex', background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%), url(/noise.png)` }}>
      <CssBaseline />
      <AppBar position="fixed" elevation={0} sx={{ background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)', width: { sm: `calc(100% - ${drawerWidth}px)` }, ml: { sm: `${drawerWidth}px` } }}>
        <Toolbar><IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}><MenuIcon /></IconButton><Typography variant="h6" noWrap component="div" sx={{ color: '#212121', fontWeight: 600 }}>Faculty Dashboard</Typography></Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)', borderRight: 'none'} }}>{drawer}</Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)', borderRight: 'none' } }} open>{drawer}</Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: {xs: 2, md: 4}, width: { sm: `calc(100% - ${drawerWidth}px)` }, minHeight: '100vh' }}>
        <Toolbar />
        <Routes>
          <Route path="/" element={<FacultyDashboardHome courses={courses} />} />
          <Route path="my-courses" element={<FacultyCourses courses={courses} />} />
          <Route path="my-courses/:courseId" element={<CourseDetail courses={courses} handleOpenAssignmentModal={handleOpenAssignmentModal} assignments={assignments} fetchAssignmentsForCourse={fetchAssignmentsForCourse} handleOpenGradingModal={handleOpenGradingModal} />} />
          <Route path="announcements" element={<FacultyAnnouncements announcements={announcements} handleAddAnnouncement={handleAddAnnouncement} />} />
           <Route path="profile" element={<FacultyProfile facultyData={facultyData} facultyDocId={facultyDocId} onProfileUpdate={handleUpdateProfile} />} />
        </Routes>
      </Box>

      <Modal open={assignmentModalOpen} onClose={handleCloseAssignmentModal}>
        <ModalBox>
            <Typography variant="h5" component="h2" sx={{mb: 3}}>Add New Assignment</Typography>
            <TextField fullWidth label="Assignment Name" variant="outlined" value={assignmentName} onChange={(e) => setAssignmentName(e.target.value)} sx={{ mb: 2 }} />
            <TextField fullWidth label="Due Date" type="date" InputLabelProps={{ shrink: true }} variant="outlined" value={dueDate} onChange={(e) => setDueDate(e.target.value)} sx={{ mb: 3 }} />
            <Button fullWidth variant="contained" size="large" onClick={handleAddAssignment}>Create Assignment</Button>
        </ModalBox>
      </Modal>
      <GradingModal open={gradingModalOpen} onClose={handleCloseGradingModal} assignment={selectedAssignment} students={studentsForGrading} onSave={handleSaveGrades} />
    </Box>
  );
}

export default FacultyDashboard;
