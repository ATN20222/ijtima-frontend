import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { useParams } from "react-router-dom";
import "./Room.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEarth, faMicrophone, faMicrophoneSlash, faPhoneSlash, faVideo, faVideoSlash } from "@fortawesome/free-solid-svg-icons";
const Room = () => {
    const { meetingId } = useParams();
    const [hubConnection, setHubConnection] = useState(null);
    const [messages, setMessages] = useState([]);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isAudioOn, setIsAudioOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnection = useRef(null);
    const localStream = useRef(null);

    useEffect(() => {
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("https://caiman-trusting-quickly.ngrok-free.app/meetingHub", {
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
                await createPeerConnection();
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
                remoteVideoRef.current.srcObject = event.streams[0];
            };

            // ✅ Get media with proper error handling
            localStream.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

            localVideoRef.current.srcObject = localStream.current;

            localStream.current.getTracks().forEach((track) => peerConnection.current.addTrack(track, localStream.current));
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

    // Toggle Video
    const toggleVideo = () => {
        if (localStream.current) {
            const videoTrack = localStream.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoOn(videoTrack.enabled);
            }
        }
    };

    // Toggle Audio
    const toggleAudio = () => {
        if (localStream.current) {
            const audioTrack = localStream.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsAudioOn(audioTrack.enabled);
            }
        }
    };

    return (
        <div>
            <h2>Meeting Room: {meetingId}</h2>

            <div className="video-container">
                <video ref={localVideoRef} autoPlay playsInline muted></video>
                <video ref={remoteVideoRef} autoPlay playsInline></video>
            </div>
            <div className="floating-controls">
                <button className="control-btn" onClick={startCall}>
                    <FontAwesomeIcon icon={faEarth}/>
                </button>
                <button className="control-btn video-btn" onClick={toggleVideo}>
                    <FontAwesomeIcon icon={!isVideoOn ?faVideoSlash: faVideo } />
                </button>

                <button className="control-btn audio-btn" onClick={toggleAudio}>
                    <FontAwesomeIcon icon={!isAudioOn ?  faMicrophoneSlash:faMicrophone} />
                </button>

                
            </div>
            
            {/* <button className="btn btn-warning" onClick={toggleVideo}>
            <FontAwesomeIcon icon={isVideoOn ?faVideoSlash: faVideo } />

            </button>
            <button className="btn btn-warning" onClick={toggleAudio}>
                <FontAwesomeIcon icon={isAudioOn ? faMicrophoneSlash :  faMicrophone}/>
            </button> */}

            <ul>
                {messages.map((msg, index) => (
                    <li key={index}>{msg}</li>
                ))}
            </ul>
        </div>
    );
};

export default Room;
