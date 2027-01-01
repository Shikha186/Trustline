import { Routes, Route, Navigate } from "react-router-dom";
import Signup from "./pages/Signup/Signup.jsx";
import Login from "./pages/Login/Login.jsx"
import "./App.css"
import Navbar from "./component/Navbar/Navbar.jsx";
import Home from "./pages/Home/Home.jsx";
import SubmitComp from "./pages/SubmitComp/SubmitComp.jsx";
import Track from "./pages/Track/Track.jsx";
import Notify from "./pages/Notify/Notify.jsx";
import About from "./component/About/About.jsx";
import ContactUs from "./component/Contact/ContactUs.jsx";
import StaffDashboard from "./pages/Dashboard/Dashboard.jsx";
import { useContext } from "react";
import { StoreContext } from "./context/StoreContext.jsx";
import MyComplaints from "./pages/MyComplaints/MyComplaints.jsx";
import FAQSection from "./component/FAQ/FAQ.jsx";
import Footer from "./component/Footer/Footer.jsx";
import Profile from "./pages/Profile/Profile.jsx";
const App=()=> {
  const { user } = useContext(StoreContext);
  const showLogin = !!user;
  const setShowLogin = () => {};
  return (
    
    
    <div>
      <Navbar showLogin={showLogin} setShowLogin={setShowLogin} />
      <Routes>
        <Route path="/" element={<Home/>} /> 
        <Route path="/signup" element={<Signup setShowLogin={setShowLogin} />} />
        <Route path="/login" element={<Login setShowLogin={setShowLogin}/>}/>
        <Route path="/submit complaint" element={<SubmitComp/>}/>
        <Route path="/track" element={<Track/>}/>
        <Route path="/notifications" element={<Notify/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/ContactUs" element={<ContactUs/>}/>
        <Route path="/Dashboard" element={<StaffDashboard/>}/>
        <Route path="/my-complaints" element={<MyComplaints/>}/>
        <Route path="/contact" element={<ContactUs/>}/>
        <Route path="/help" element={<FAQSection/>}/>
        <Route path="/profile" element={<Profile/>}/>
      </Routes>
      <Footer/>
    </div>
 
     
  );
}

export default App;
