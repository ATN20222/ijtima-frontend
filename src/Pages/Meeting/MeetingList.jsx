import React, { useState, useEffect } from 'react';
import { Accordion, Card, Button } from 'react-bootstrap';
import './MeetingList.css';
import axiosInstance from '../../Services/AxiosApi';
import { MeetingService } from '../../Services/Api';

const MeetingList = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Replace with actual API call
    const fetchMeetings = async () => {
      try {
        // Mock data for now - replace with actual API call
        const mockMeetings = [
          {
            id: '1',
            title: 'Team Meeting',
            transcript: 'This is a sample transcript of the meeting...',
            summary: 'Meeting summary goes here...',
            date: '2024-04-15'
          },
          {
            id: '2',
            title: 'Project Review',
            transcript: 'Another sample transcript...',
            summary: 'Another meeting summary...',
            date: '2024-04-16'
          }
        ];
        const response = await MeetingService.GetMeetingsDataList();
        response.reverse();
        console.log(response);
        setMeetings(response);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching meetings:', error);
        setLoading(false);
      }
    };

    fetchMeetings();
  }, []);

  if (loading) {
    return <div className="loading">Loading meetings...</div>;
  }

  return (
    <div className="container">
      <h2 className="mb-4 mt-4">Meeting History</h2>
      <Accordion defaultActiveKey="0">
        {meetings.map((meeting, index) => (
          <Accordion.Item key={meeting.id} eventKey={index.toString()}>
            <Accordion.Header>
              <div className="meeting-header">
                <span className="meeting-title">{meeting.meeting?.title}</span>
                <span className="meeting-date">{meeting.meeting?.meetingId}</span>
              </div>
            </Accordion.Header>
            <Accordion.Body>

              <div className="meeting-details">
                {meeting.isFinished ? (
                  <>
                    <h4>Transcript</h4>
                    <p>{meeting.transcription}</p>
                    <h4>Summary</h4>
                    <p>{meeting.summary}</p>
                  </>
                ) : (
                  <p>Processing meeting details, please check back later...</p>
                )}
              </div>
              
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  );
};

export default MeetingList; 