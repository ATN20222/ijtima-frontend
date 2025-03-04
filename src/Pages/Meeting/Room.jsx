import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { useParams } from "react-router-dom";

const Room = () => {
    const { meetingId } = useParams();
    const [hubConnection, setHubConnection] = useState(null);
    const [messages, setMessages] = useState([]);
    const [remoteStream, setRemoteStream] = useState(null);

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnection = useRef(null);

    useEffect(() => {
        // Initialize SignalR Connection
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("https://localhost:7056/meetingHub", {
                skipNegotiation: true,
                transport: signalR.HttpTransportType.WebSockets,
                withCredentials: true
            })
            .configureLogging(signalR.LogLevel.Information)
            .withAutomaticReconnect()
            .build();


        connection.start().then(() => {
            console.log("Connected to SignalR");
            connection.invoke("JoinMeeting", meetingId);
        });

        connection.on("UserJoined", (user) => {
            setMessages((prev) => [...prev, `${user} joined`]);
        });

        connection.on("ReceiveMessage", (message) => {
            setMessages((prev) => [...prev, message]);
        });

        connection.on("Offer", async (offer) => {
            if (!peerConnection.current || peerConnection.current.signalingState === "closed") {
                await createPeerConnection(); // Ensure a fresh connection
            }
            try {
                await peerConnection.current.setRemoteDescription(new RTCSessionDescription(offer));
                const answer = await peerConnection.current.createAnswer();
                await peerConnection.current.setLocalDescription(answer);
                connection.invoke("SendAnswer", meetingId, answer);
            } catch (error) {
                console.error("Error handling offer:", error);
            }
        });
        
        connection.on("Answer", async (answer) => {
            if (peerConnection.current) {
                await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answer));
            }
        });

        connection.on("IceCandidate", async (candidate) => {
            if (peerConnection.current) {
                await peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate));
            }
        });

        setHubConnection(connection);

        return () => {
            connection.stop();
            if (peerConnection.current) peerConnection.current.close();
        };
    }, [meetingId]);

    const createPeerConnection = async () => {
        try {
            peerConnection.current = new RTCPeerConnection({
                iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
            });
    
            peerConnection.current.onicecandidate = (event) => {
                if (event.candidate) {
                    hubConnection.invoke("SendIceCandidate", meetingId, event.candidate);
                }
            };
    
            peerConnection.current.ontrack = (event) => {
                setRemoteStream(event.streams[0]);
                remoteVideoRef.current.srcObject = event.streams[0]; // Ensure remote video updates
            };
    
            // ✅ Get media with proper error handling
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            localVideoRef.current.srcObject = stream;
    
            stream.getTracks().forEach((track) => peerConnection.current.addTrack(track, stream));
        } catch (error) {
            console.error("Error accessing media devices:", error);
            alert("Camera/Microphone access is required for video calls.");
        }
    };
    


    

    const startCall = async () => {
        if (!peerConnection.current || peerConnection.current.signalingState === "closed") {
            await createPeerConnection();
        }
        const offer = await peerConnection.current.createOffer();
        await peerConnection.current.setLocalDescription(offer);
        hubConnection.invoke("SendOffer", meetingId, offer);
    };
    

    return (
        <div>
            <h2>Meeting Room: {meetingId}</h2>

            <div className="video-container">
                <video ref={localVideoRef} autoPlay playsInline muted></video>
                <video ref={remoteVideoRef} autoPlay playsInline></video>
            </div>

            <button onClick={startCall}>Start Video Call</button>

            <ul>
                {messages.map((msg, index) => (
                    <li key={index}>{msg}</li>
                ))}
            </ul>
        </div>
    );
};

export default Room;
