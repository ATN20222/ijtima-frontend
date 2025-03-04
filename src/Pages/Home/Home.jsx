import React, { useState } from 'react';
import Icon from '../../Assets/Images/LogoIcon.png';
import { useNavigate } from 'react-router-dom';
import { MeetingService } from '../../Services/Api';
const Home = () => {
    const [meetingId, setMeetingId] = useState('');
    const navigate = useNavigate();
    const handleJoinMeeting = async () => {
        // var meetingId = Math.random().toString(36).substring(7)+Date.now();
        // setMeetingId(meetingId);
        try{
            await MeetingService.JoinMeeting(meetingId);
            console.log('Meeting Joined');
            navigate(`/meeting/${meetingId}`);
            
        }catch(e){ 
            console.log('Error:', e);
        }

    }
    
    return (
        <div className='container'>
            <div className="mt-5 d-flex flex-column align-items-center justify-content-center flex-grow-1 text-center p-4">
                <img src={Icon} width="150px" alt="" />
                <h1 className="fs-3 fw-bold">مكالمات فيديو واجتماعات للجميع</h1>
                <p className="text-secondary mt-2">
                    ijtima' يمكنك التواصل والتعاون والحصول علي ملخص للاجتماع  من أي مكان باستخدام
                </p>

                <div className="mt-4 d-flex gap-3">
                    <button className="btn btn-success px-4 py-2 shadow" onClick={handleJoinMeeting} >اجتماع جديد</button>
                    <input
                        type="text"
                        placeholder="إدخال رمز أو رابط"
                        value={meetingId}
                        onChange={(e) => setMeetingId(e.target.value)}
                        className="form-control w-auto"
                    />
                </div>
            </div>
            {/* {meetingId && 
            
            <iframe allow="camera; microphone; fullscreen; display-capture; autoplay" src={`https://meet.jit.si/+${meetingId}`} style={{height: "100vh", width: "100%", border: "0px",}}></iframe>
            } */}
        </div>
    );
};

export default Home;