import Header from "../../component/header/Header";
import "./Home.css";
import About from "../../component/About/About";
import Features from "../../component/features/features";


import FAQSection from "../../component/FAQ/FAQ";


const Home=()=> {
    return(
        <div className="home">
            <Header/>
            <About/>
            <Features/>
            <FAQSection/>   
            
        
        </div>
    )
}
export default Home;