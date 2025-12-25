import React, { useState, useEffect, useRef } from 'react';
import { Box, Drawer, AppBar, Toolbar, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText, CssBaseline, IconButton, Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Card, CardContent, CardActions, Button, LinearProgress, Divider, CircularProgress, Modal, Fab, TextField, Badge } from '@mui/material';
import { Menu as MenuIcon, Dashboard as DashboardIcon, School as SchoolIcon, Grade as GradeIcon, AccountCircle as AccountCircleIcon, Logout as LogoutIcon, Assignment, Announcement, Add as AddIcon, Close as CloseIcon, Edit as EditIcon, CameraAlt as CameraAltIcon } from '@mui/icons-material';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { db, storage } from '../firebase';
import { collection, getDocs, query, where, documentId, orderBy, limit, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { styled, useTheme } from '@mui/material/styles';

const drawerWidth = 240;

// --- STYLES ---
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
    width: 600,
    background: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(15px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '24px',
    boxShadow: '0 16px 40px -12px rgba(0,0,0,0.3)',
    padding: theme.spacing(4),
}));

// --- PAGE COMPONENTS ---

const SummaryCard = ({ title, value, icon, glow }) => (
  <StyledPaper sx={{ p: 3, justifyContent: 'center', alignItems: 'center', boxShadow: glow ? glow : undefined }}>
    {icon}
    <Typography variant="h4" component="p" sx={{ mt: 2, fontWeight: 'bold', color: 'primary.main' }}>{value}</Typography>
    <Typography color="text.secondary" sx={{ fontWeight: 500 }}>{title}</Typography>
  </StyledPaper>
);

const StudentDashboardHome = ({ studentData, coursesData, assignmentsData, announcementsData }) => {
    const theme = useTheme();
    const gpa = studentData?.gpa || 'N/A';
    const coursesCount = coursesData?.length || 0;
    return (
        <Box sx={{ flexGrow: 1 }}>
            <Grid container spacing={4} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}><SummaryCard title="Enrolled Courses" value={coursesCount} icon={<SchoolIcon sx={{ fontSize: 48, color: 'primary.dark' }} />} /></Grid>
                <Grid item xs={12} md={4}><SummaryCard title="Overall GPA" value={gpa} icon={<GradeIcon sx={{ fontSize: 48, color: 'primary.dark' }} />} glow={theme.glow.main} /></Grid>
                <Grid item xs={12} md={4}><SummaryCard title="Upcoming Deadlines" value={assignmentsData.length} icon={<Assignment sx={{ fontSize: 48, color: 'primary.dark' }} />} /></Grid>
            </Grid>
            <Grid container spacing={4}>
                <Grid item xs={12} lg={7}>
                    <StyledPaper>
                        <Typography variant="h6" gutterBottom>Grade Performance</Typography>
                        <Box sx={{flexGrow: 1}}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={coursesData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="grade" fill={theme.palette.primary.main} radius={[10, 10, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </Box>
                    </StyledPaper>
                </Grid>
                <Grid item xs={12} lg={5}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 4}}>
                        <StyledPaper sx={{ flexGrow: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}><Assignment sx={{ mr: 1, color: 'primary.main'}} /><Typography variant="h6">Upcoming Deadlines</Typography></Box>
                            <List>{assignmentsData.map((item, index) => (
                                <ListItem key={index} disablePadding><ListItemText primary={item.name} secondary={`Due: ${item.dueDate}`} /></ListItem>
                            ))}</List>
                        </StyledPaper>
                        <StyledPaper sx={{ flexGrow: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}><Announcement sx={{ mr: 1, color: 'primary.main'}} /><Typography variant="h6">Recent Announcements</Typography></Box>
                            <List>{announcementsData.map((item, index) => (
                                <ListItem key={index} disablePadding><ListItemText primary={item.title} secondary={new Date(item.date.seconds * 1000).toLocaleDateString()} /></ListItem>
                            ))}</List>
                        </StyledPaper>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

const MyCourses = ({ coursesData, handleOpenEnrollModal }) => (
  <StyledPaper>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" gutterBottom sx={{flexGrow: 0, mb: 0}}>My Courses</Typography>
        <Fab color="primary" size="small" onClick={handleOpenEnrollModal}><AddIcon /></Fab>
    </Box>
    <TableContainer component={Paper} elevation={0} sx={{background: 'transparent'}}>
      <Table><TableHead><TableRow><TableCell>Course ID</TableCell><TableCell>Course Name</TableCell><TableCell>Instructor</TableCell><TableCell>Progress</TableCell></TableRow></TableHead>
        <TableBody>{coursesData.map((row) => (
            <TableRow key={row.id} sx={{'&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell>{row.id}</TableCell>
                <TableCell sx={{fontWeight: 500}}>{row.name}</TableCell>
                <TableCell>{row.instructor}</TableCell>
                <TableCell><LinearProgress variant="determinate" value={row.progress || 0} sx={{ height: 8, borderRadius: 4 }} /></TableCell>
            </TableRow>
        ))}</TableBody>
      </Table>
    </TableContainer>
  </StyledPaper>
);

const MyGrades = ({ coursesData, onCourseClick }) => (
    <StyledPaper>
        <Typography variant="h4" gutterBottom sx={{flexGrow: 0}}>My Grades</Typography>
        <TableContainer component={Paper} elevation={0} sx={{background: 'transparent'}}>
            <Table>
                <TableHead><TableRow><TableCell>Subject</TableCell><TableCell align="right">Overall Grade</TableCell></TableRow></TableHead>
                <TableBody>{coursesData.map((row) => (
                    <TableRow key={row.id} hover onClick={() => onCourseClick(row)} sx={{cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell sx={{fontWeight: 500}}>{row.name}</TableCell>
                        <TableCell align="right">{row.grade || 'N/A'}%</TableCell>
                    </TableRow>
                ))}</TableBody>
            </Table>
        </TableContainer>
    </StyledPaper>
);

const Profile = ({ studentData, studentDocId, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(studentData?.name || '');
    const [profileImageFile, setProfileImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(studentData?.photoURL || null);
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        setEditedName(studentData?.name || '');
        setPreviewUrl(studentData?.photoURL || null);
    }, [studentData]);

    const handleEdit = () => setIsEditing(true);
    const handleCancel = () => {
        setIsEditing(false);
        setEditedName(studentData?.name || '');
        setProfileImageFile(null);
        setPreviewUrl(studentData?.photoURL || null);
    };

    const handleSave = async () => {
        if (!studentDocId) return;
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
                            {!previewUrl && (studentData?.name ? studentData.name.charAt(0) : 'S')}
                        </Avatar>
                    </Badge>
                    <input type="file" hidden ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
                    {isEditing ? (
                        <TextField fullWidth label="Full Name" value={editedName} onChange={(e) => setEditedName(e.target.value)} variant="outlined" sx={{ mb: 2 }}/>
                    ) : (
                        <Typography variant="h4" component="div" gutterBottom sx={{ fontWeight: 'bold' }}>{studentData?.name || 'Student Name'}</Typography>
                    )}
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>{studentData?.major || 'Major'}</Typography>
                    <Typography variant="body1" color="text.secondary">{studentData?.email || 'student.email@university.edu'}</Typography>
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


function StudentDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [studentData, setStudentData] = useState(null);
  const [studentDocId, setStudentDocId] = useState(null);
  const [coursesData, setCoursesData] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [assignmentsData, setAssignmentsData] = useState([]);
  const [announcementsData, setAnnouncementsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [gradeDetailModalOpen, setGradeDetailModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const theme = useTheme();

  const fetchAllData = async (force = false) => {
    if (currentUser) {
        if (!force && studentData) { setLoading(false); return;}
        try {
            setLoading(true);
            const studentQuery = query(collection(db, "students"), where("email", "==", currentUser.email));
            const studentSnapshot = await getDocs(studentQuery);
            let studentDocData = null;
            if (!studentSnapshot.empty) {
                const studentDoc = studentSnapshot.docs[0];
                studentDocData = studentDoc.data();
                setStudentData(studentDocData);
                setStudentDocId(studentDoc.id);
            }
            const coursesSnapshot = await getDocs(collection(db, "courses"));
            const allCoursesList = coursesSnapshot.docs.map(doc => ({...doc.data(), id: doc.id}));
            setAllCourses(allCoursesList);
            const announcementsQuery = query(collection(db, "announcements"), orderBy("date", "desc"), limit(5));
            const announcementsSnapshot = await getDocs(announcementsQuery);
            setAnnouncementsData(announcementsSnapshot.docs.map(doc => doc.data()));
            if (studentDocData) {
                const enrolledIds = studentDocData.coursesEnrolled || [];
                setCoursesData(allCoursesList.filter(c => enrolledIds.includes(c.id)));
                if(enrolledIds.length > 0) {
                    const assignmentsQuery = query(collection(db, "assignments"), where("courseId", "in", enrolledIds));
                    const assignmentsSnapshot = await getDocs(assignmentsQuery);
                    setAssignmentsData(assignmentsSnapshot.docs.map(doc => ({...doc.data(), id: doc.id })));
                }
            }
        } catch (error) { console.error("Error fetching data: ", error); } 
        finally { setLoading(false); }
    }
  };

  useEffect(() => { fetchAllData(); }, [currentUser]);

  const handleUpdateProfile = async (newName, imageFile) => {
    if (!studentDocId) throw new Error("Student document ID not found.");

    const updateData = {};

    if (newName !== studentData.name) {
        updateData.name = newName;
    }

    if (imageFile) {
        const imageRef = ref(storage, `profile_images/${currentUser.uid}/${imageFile.name}`);
        const snapshot = await uploadBytes(imageRef, imageFile);
        const photoURL = await getDownloadURL(snapshot.ref);
        updateData.photoURL = photoURL;
    }

    if (Object.keys(updateData).length > 0) {
        const studentRef = doc(db, "students", studentDocId);
        await updateDoc(studentRef, updateData);
        await fetchAllData(true); // Refresh data only if an update happened
    }
  }

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleLogout = async () => { try { await logout(); navigate('/login'); } catch (error) { console.error("Error signing out: ", error); } };
  const handleOpenEnrollModal = () => setEnrollModalOpen(true);
  const handleCloseEnrollModal = () => setEnrollModalOpen(false);
  const handleOpenGradeDetailModal = (course) => { setSelectedCourse(course); setGradeDetailModalOpen(true); }
  const handleCloseGradeDetailModal = () => { setSelectedCourse(null); setGradeDetailModalOpen(false); }
  const handleEnroll = async (courseId) => {
      if (!studentDocId) return;
      try {
          await updateDoc(doc(db, 'students', studentDocId), { coursesEnrolled: arrayUnion(courseId) });
          await fetchAllData(true);
          handleCloseEnrollModal();
      } catch (error) { console.error("Error enrolling in course: ", error); }
  }

  const availableCourses = allCourses.filter(c => !coursesData.some(ec => ec.id === c.id));
  const courseAssignments = selectedCourse ? assignmentsData.filter(a => a.courseId === selectedCourse.id) : [];

  const drawer = (
    <div style={{background: 'transparent'}}>
      <Toolbar />
      <List>{[ { text: 'Dashboard', icon: <DashboardIcon />, path: '/' }, { text: 'My Courses', icon: <SchoolIcon />, path: '/my-courses' }, { text: 'My Grades', icon: <GradeIcon />, path: '/my-grades' }, { text: 'Profile', icon: <AccountCircleIcon />, path: '/profile' } ].map((item) => (
          <ListItemButton component={Link} to={item.path} key={item.text} sx={{ m: 1, borderRadius: '8px', '&.Mui-selected': { background: 'rgba(41, 98, 255, 0.1)', boxShadow: `inset 0 0 8px rgba(41, 98, 255, 0.4)`, '&:hover': { background: 'rgba(41, 98, 255, 0.15)' } } }}>
            <ListItemIcon sx={{color: '#212121'}}>{item.icon}</ListItemIcon><ListItemText primary={item.text} />
          </ListItemButton>
        ))}<ListItemButton onClick={handleLogout} sx={{m: 1, borderRadius: '8px'}}><ListItemIcon sx={{color: '#212121'}}><LogoutIcon /></ListItemIcon><ListItemText primary="Logout" /></ListItemButton>
      </List>
    </div>
  );

  if (loading && !studentData) { return ( <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)` }}><CircularProgress /></Box> );}

  return (
    <Box sx={{ display: 'flex', background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%), url(/noise.png)` }}>
      <CssBaseline />
      <AppBar position="fixed" elevation={0} sx={{ background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)', width: { sm: `calc(100% - ${drawerWidth}px)` }, ml: { sm: `${drawerWidth}px` } }}>
        <Toolbar><IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}><MenuIcon /></IconButton><Typography variant="h6" noWrap component="div" sx={{ color: '#212121', fontWeight: 600 }}>Student Dashboard</Typography></Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)', borderRight: 'none'} }}>{drawer}</Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)', borderRight: 'none' } }} open>{drawer}</Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: {xs: 2, md: 4}, width: { sm: `calc(100% - ${drawerWidth}px)` }, minHeight: '100vh' }}>
        <Toolbar />
        <Routes>
          <Route path="/" element={<StudentDashboardHome studentData={studentData} coursesData={coursesData} assignmentsData={assignmentsData} announcementsData={announcementsData} />} />
          <Route path="my-courses" element={<MyCourses coursesData={coursesData} handleOpenEnrollModal={handleOpenEnrollModal} />} />
          <Route path="my-grades" element={<MyGrades coursesData={coursesData} onCourseClick={handleOpenGradeDetailModal} />} />
          <Route path="profile" element={<Profile studentData={studentData} studentDocId={studentDocId} onProfileUpdate={handleUpdateProfile} />} />
        </Routes>
      </Box>
      <Modal open={enrollModalOpen} onClose={handleCloseEnrollModal}>
          <ModalBox>
              <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3}}>
                <Typography variant="h5" component="h2">Enroll in a New Course</Typography>
                <IconButton onClick={handleCloseEnrollModal}><CloseIcon/></IconButton>
              </Box>
              <List sx={{maxHeight: 400, overflow: 'auto'}}>
                  {availableCourses.length > 0 ? availableCourses.map(course => (
                      <ListItem key={course.id} secondaryAction={<Button variant="contained" onClick={() => handleEnroll(course.id)}>Enroll</Button>}>
                          <ListItemText primary={course.name} secondary={`Instructor: ${course.instructor}`} />
                      </ListItem>
                  )) : <Typography>No other courses available for enrollment.</Typography>}
              </List>
          </ModalBox>
      </Modal>
      {selectedCourse && (
          <Modal open={gradeDetailModalOpen} onClose={handleCloseGradeDetailModal}>
              <ModalBox>
                  <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3}}>
                    <Box>
                        <Typography variant="h5" component="h2">{selectedCourse.name}</Typography>
                        <Typography variant="h6" color="primary">Overall: {selectedCourse.grade}%</Typography>
                    </Box>
                    <IconButton onClick={handleCloseGradeDetailModal}><CloseIcon/></IconButton>
                  </Box>
                  <TableContainer component={Paper} elevation={0} sx={{background: 'transparent', maxHeight: 400}}>
                      <Table stickyHeader><TableHead><TableRow><TableCell>Assignment</TableCell><TableCell align="right">Grade</TableCell></TableRow></TableHead>
                          <TableBody>
                              {courseAssignments.length > 0 ? courseAssignments.map(assignment => (
                                  <TableRow key={assignment.id}>
                                      <TableCell>{assignment.name}</TableCell>
                                      <TableCell align="right">{assignment.grade || 'N/A'}%</TableCell>
                                  </TableRow>
                              )) : <TableRow><TableCell colSpan={2}>No assignments found for this course.</TableCell></TableRow>}
                          </TableBody>
                      </Table>
                  </TableContainer>
              </ModalBox>
          </Modal>
      )}
    </Box>
  );
}

export default StudentDashboard;
