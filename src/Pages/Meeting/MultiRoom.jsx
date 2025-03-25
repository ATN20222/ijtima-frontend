import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { useParams } from "react-router-dom";
import "./Room.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEarth, faMicrophone, faMicrophoneSlash, faPhoneSlash, faVideo, faVideoSlash } from "@fortawesome/free-solid-svg-icons";

const MultiRoom = () => {
    const { meetingId } = useParams();
    const [hubConnection, setHubConnection] = useState(null);
    const [messages, setMessages] = useState([]);
    const [remoteStreams, setRemoteStreams] = useState({});
    const [isAudioOn, setIsAudioOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);

    const localVideoRef = useRef(null);
    const peerConnections = useRef({});
    const localStream = useRef(null);

    useEffect(() => {
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("https://caiman-trusting-quickly.ngrok-free.app/MultiMeetingHub", {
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

        connection.on("UserJoined", async (userId) => {
            setMessages((prev) => [...prev, `${userId} joined`]);
            await createPeerConnection(userId, connection);
            if (localStream.current) {
                const offer = await peerConnections.current[userId].createOffer();
                await peerConnections.current[userId].setLocalDescription(offer);
                connection.invoke("SendOffer", meetingId, userId, offer);
            }
        });

        connection.on("UserLeft", (userId) => {
            setMessages((prev) => [...prev, `${userId} left`]);
            if (peerConnections.current[userId]) {
                peerConnections.current[userId].close();
                delete peerConnections.current[userId];
            }
            setRemoteStreams((prev) => {
                const newStreams = { ...prev };
                delete newStreams[userId];
                return newStreams;
            });
        });

        connection.on("ReceiveMessage", (message) => {
            setMessages((prev) => [...prev, message]);
        });

        connection.on("Offer", async (fromUserId, offer) => {
            if (!peerConnections.current[fromUserId]) {
                await createPeerConnection(fromUserId, connection);
            }
            await peerConnections.current[fromUserId].setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await peerConnections.current[fromUserId].createAnswer();
            await peerConnections.current[fromUserId].setLocalDescription(answer);
            connection.invoke("SendAnswer", meetingId, fromUserId, answer);
        });

        connection.on("Answer", async (fromUserId, answer) => {
            if (peerConnections.current[fromUserId]) {
                await peerConnections.current[fromUserId].setRemoteDescription(new RTCSessionDescription(answer));
            }
        });

        connection.on("IceCandidate", async (fromUserId, candidate) => {
            if (peerConnections.current[fromUserId]) {
                await peerConnections.current[fromUserId].addIceCandidate(new RTCIceCandidate(candidate));
            }
        });

        setHubConnection(connection);

        return () => {
            connection.stop();
            Object.values(peerConnections.current).forEach(pc => pc.close());
        };
    }, [meetingId]);

    const createPeerConnection = async (userId, connection) => {
        try {
            const peerConnection = new RTCPeerConnection({
                iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
            });

            peerConnection.onicecandidate = (event) => {
                if (event.candidate && connection) {
                    connection.invoke("SendIceCandidate", meetingId, userId, event.candidate);
                }
            };

            peerConnection.ontrack = (event) => {
                setRemoteStreams((prev) => ({
                    ...prev,
                    [userId]: event.streams[0]
                }));
            };

            if (localStream.current) {
                localStream.current.getTracks().forEach((track) => peerConnection.addTrack(track, localStream.current));
            }

            peerConnections.current[userId] = peerConnection;
        } catch (error) {
            console.error("Error creating peer connection:", error);
        }
    };

    const startLocalStream = async () => {
        try {
            localStream.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            localVideoRef.current.srcObject = localStream.current;

            // Add local stream to all existing peer connections
            Object.values(peerConnections.current).forEach((pc) => {
                localStream.current.getTracks().forEach((track) => pc.addTrack(track, localStream.current));
            });
        } catch (error) {
            console.error("Error accessing media devices:", error);
            alert("Camera/Microphone access is required for video calls.");
        }
    };

    const toggleVideo = () => {
        if (localStream.current) {
            const videoTrack = localStream.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoOn(videoTrack.enabled);
            }
        }
    };

    const toggleAudio = () => {
        if (localStream.current) {
            const audioTrack = localStream.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsAudioOn(audioTrack.enabled);
            }
        }
    };

    useEffect(() => {
        startLocalStream();
    }, []);

    return (
        <div>
            <h2>Meeting Room: {meetingId}</h2>

            <div className="video-container">
                <video ref={localVideoRef} autoPlay playsInline muted></video>
                {Object.entries(remoteStreams).map(([userId, stream]) => (
                    <video key={userId} autoPlay playsInline ref={(ref) => { if (ref) ref.srcObject = stream; }}></video>
                ))}
            </div>

            <div className="floating-controls">
                <button className="control-btn" onClick={startLocalStream}>
                    <FontAwesomeIcon icon={faEarth} />
                </button>
                <button className="control-btn video-btn" onClick={toggleVideo}>
                    <FontAwesomeIcon icon={!isVideoOn ? faVideoSlash : faVideo} />
                </button>
                <button className="control-btn audio-btn" onClick={toggleAudio}>
                    <FontAwesomeIcon icon={!isAudioOn ? faMicrophoneSlash : faMicrophone} />
                </button>
            </div>

            <ul>
                {messages.map((msg, index) => (
                    <li key={index}>{msg}</li>
                ))}
            </ul>
        </div>
    );
};

export default MultiRoom;