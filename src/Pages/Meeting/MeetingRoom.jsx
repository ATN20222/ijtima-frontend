import React, { useEffect, useRef, useState } from "react";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

const MeetingRoom = () => {
    const [meetingId, setMeetingId] = useState("");
    const [connection, setConnection] = useState(null);
    const [joined, setJoined] = useState(false);
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnection = useRef(null);

    useEffect(() => {
        peerConnection.current = new RTCPeerConnection({
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });

        peerConnection.current.ontrack = (event) => {
            if (!remoteVideoRef.current.srcObject) {
                remoteVideoRef.current.srcObject = event.streams[0];
            }
        };

        peerConnection.current.onicecandidate = (event) => {
            if (event.candidate && connection && meetingId) {
                connection.invoke("SendIceCandidate", meetingId, event.candidate).catch(console.error);
            }
        };

        return () => peerConnection.current.close();
    }, [meetingId, connection]);

    useEffect(() => {
        const newConnection = new HubConnectionBuilder()
            .withUrl("https://localhost:7236/streamHub")
            .configureLogging(LogLevel.Information)
            .withAutomaticReconnect()
            .build();

        newConnection.on("ReceiveOffer", async (sender, offer) => {
            if (!meetingId || !peerConnection.current) {
                console.error("Meeting ID not set or peer connection not initialized.");
                return;
            }
            try {
                const parsedOffer = JSON.parse(offer);
                await peerConnection.current.setRemoteDescription(new RTCSessionDescription(parsedOffer));
                const answer = await peerConnection.current.createAnswer();
                await peerConnection.current.setLocalDescription(answer);
                await newConnection.invoke("SendAnswer", meetingId, JSON.stringify(answer));
            } catch (error) {
                console.error("Error processing offer:", error);
            }
        });

        newConnection.on("ReceiveAnswer", async (sender, answer) => {
            if (peerConnection.current) {
                await peerConnection.current.setRemoteDescription(new RTCSessionDescription(JSON.parse(answer)));
            }
        });

        newConnection.on("ReceiveIceCandidate", async (sender, candidate) => {
            if (peerConnection.current) {
                try {
                    await peerConnection.current.addIceCandidate(new RTCIceCandidate(JSON.parse(candidate)));
                } catch (error) {
                    console.error("Error adding ICE candidate:", error);
                }
            }
        });

        newConnection.start()
            .then(() => setConnection(newConnection))
            .catch(console.error);
        return () => newConnection.stop();
    }, []);

    const joinMeeting = async () => {
        if (!meetingId) {
            alert("Please enter a meeting ID");
            return;
        }
        if (!connection) {
            alert("SignalR connection not established yet. Please wait.");
            return;
        }
        try {
            await connection.invoke("JoinMeeting", meetingId);
            setJoined(true);
        } catch (error) {
            console.error("Failed to join the meeting:", error);
            alert("Failed to join the meeting. Please check the meeting ID.");
        }
    };
    
    const startScreenShare = async () => {
        try {
            if (!meetingId || !connection || !peerConnection.current || !joined) {
                alert("Not connected to the meeting.");
                return;
            }
            console.log("Starting screen share...");
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            localVideoRef.current.srcObject = stream;
            
            stream.getTracks().forEach(track => peerConnection.current.addTrack(track, stream));
            
            const offer = await peerConnection.current.createOffer();
            await peerConnection.current.setLocalDescription(offer);
            
            console.log("Sending screen share offer...");
            await connection.invoke("SendOffer", meetingId, JSON.stringify(offer));
        } catch (error) {
            console.error("Failed to start screen sharing:", error);
            alert(`Failed to start screen sharing: ${error.message}`);
        }
    };

    return (
        <div>
            {!joined ? (
                <div>
                    <input
                        type="text"
                        placeholder="Enter Meeting ID"
                        value={meetingId}
                        onChange={(e) => setMeetingId(e.target.value)}
                    />
                    <button onClick={joinMeeting}>Join Meeting</button>
                </div>
            ) : (
                <div>
                    <video ref={localVideoRef} autoPlay playsInline style={{ width: "45%" }}></video>
                    <video ref={remoteVideoRef} autoPlay playsInline style={{ width: "45%" }}></video>
                    <button onClick={startScreenShare}>Share Screen</button>
                </div>
            )}
        </div>
    );
};

export default MeetingRoom;
