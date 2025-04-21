import React, { useState } from 'react';
import Icon from '../../Assets/Images/LogoIcon.png';
import { useNavigate } from 'react-router-dom';
import { MeetingService } from '../../Services/Api';
import { Modal, Button, Form } from 'react-bootstrap';

const Home = () => {
    const [meetingId, setMeetingId] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newMeetingTitle, setNewMeetingTitle] = useState('');
    const navigate = useNavigate();

    const handleJoinMeeting = async () => {
        try {
            await MeetingService.JoinMeeting(meetingId);
            console.log('Meeting Joined');
            navigate(`/meeting/${meetingId}`);
        } catch (e) {
            console.log('Error:', e);
        }
    };

    const handleCreateMeeting = async () => {
        if (newMeetingTitle) {
            try {
                const response = await MeetingService.CreateMeeting(newMeetingTitle);
                console.log('Meeting Created with ID:', response.meetingId);
                navigate(`/meeting/${response.meetingId}`);
                setShowCreateModal(false);
            } catch (e) {
                console.log('Error:', e);
            }
        }
    };

    return (
        <div className='container'>
            <div className="mt-5 d-flex flex-column align-items-center justify-content-center flex-grow-1 text-center p-4">
                <img src={Icon} width="150px" alt="" />
                <h1 className="fs-3 fw-bold">مكالمات فيديو واجتماعات للجميع</h1>
                <p className="text-secondary mt-2">
                    ijtima' يمكنك التواصل والتعاون والحصول علي ملخص للاجتماع من أي مكان باستخدام
                </p>

                <div className="mt-4 d-flex gap-3">
                    <button className="btn btn-success px-4 py-2 shadow" onClick={handleJoinMeeting}>دخول اجتماع</button>
                    <input
                        type="text"
                        placeholder="إدخال رمز أو رابط"
                        value={meetingId}
                        onChange={(e) => setMeetingId(e.target.value)}
                        className="form-control w-auto"
                    />
                    <button className="btn btn-primary px-4 py-2 shadow" onClick={() => setShowCreateModal(true)}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>

                    </button>
                </div>
            </div>

            <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>إنشاء اجتماع جديد</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group controlId="formMeetingTitle">
                            <Form.Label>عنوان الاجتماع</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="أدخل عنوان الاجتماع"
                                value={newMeetingTitle}
                                onChange={(e) => setNewMeetingTitle(e.target.value)}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                        إلغاء
                    </Button>
                    <Button variant="primary" onClick={handleCreateMeeting}>
                        إنشاء
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default Home;