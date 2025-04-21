import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { useNavigate, useParams } from "react-router-dom";
import "./Room.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEarth, faMicrophone, faMicrophoneSlash, faVideo, faVideoSlash, faRecordVinyl, faStop, faCloudUpload, faCloudDownload, faPhone } from "@fortawesome/free-solid-svg-icons";
import { MeetingService } from "../../Services/Api";
import { Toast } from "react-bootstrap";

const Room = () => {
    const { meetingId } = useParams();
    const [show, setShow] = useState(false);
    const [isUploading , setIsUploading] = useState(false);
    const [hubConnection, setHubConnection] = useState(null);
    const [messages, setMessages] = useState([]);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isAudioOn, setIsAudioOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [isRecording, setIsRecording] = useState(false);
    const [hasRecording, setHasRecording] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState([]);
    const [audioContext, setAudioContext] = useState(null);
    const [destinationNode, setDestinationNode] = useState(null);

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnection = useRef(null);
    const localStream = useRef(null);
    const mediaRecorder = useRef(null);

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
            if (audioContext) audioContext.close();
        };
    }, [meetingId]);

    const createPeerConnection = async () => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            setAudioContext(ctx);
            const dest = ctx.createMediaStreamDestination();
            setDestinationNode(dest);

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
                
                if (event.track.kind === 'audio') {
                    const source = ctx.createMediaStreamSource(new MediaStream([event.track]));
                    source.connect(dest);
                }
            };

            localStream.current = await navigator.mediaDevices.getUserMedia({ 
                video: true, 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });
            localVideoRef.current.srcObject = localStream.current;

            const localAudioTrack = localStream.current.getAudioTracks()[0];
            if (localAudioTrack) {
                const source = ctx.createMediaStreamSource(new MediaStream([localAudioTrack]));
                source.connect(dest);
            }

            localStream.current.getTracks().forEach((track) => peerConnection.current.addTrack(track, localStream.current));
        } catch (error) {
            console.error("Error accessing media devices:", error);
            alert("Microphone access is required for audio calls.");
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

    const startRecording = () => {
        if (destinationNode) {
            setRecordedChunks([]); // Clear previous recording
            setHasRecording(false);
            
            const mixedAudioStream = destinationNode.stream;
            mediaRecorder.current = new MediaRecorder(mixedAudioStream, { 
                mimeType: 'audio/webm; codecs=opus' 
            });

            mediaRecorder.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    setRecordedChunks((prev) => [...prev, event.data]);
                }
            };

            mediaRecorder.current.onstop = () => {
                setHasRecording(true);
            };

            mediaRecorder.current.start(100); // Collect data every 100ms
            setIsRecording(true);
        }
    };

    const stopRecording = () => {
        if (mediaRecorder.current && isRecording) {
            mediaRecorder.current.stop();
            setIsRecording(false);
        }
    };

    const downloadRecording = () => {
        if (recordedChunks.length > 0) {
            const blob = new Blob(recordedChunks, { type: "audio/webm" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `meeting_audio_${meetingId}.webm`;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 100);
        }
    };
    const navigate = useNavigate();
    const upload = async () => {
        if (recordedChunks.length > 0) {
            const blob = new Blob(recordedChunks, { type: "audio/webm" });
            try {
                setIsUploading(true);
                const response = await MeetingService.UploadMeeting(meetingId, blob);
                console.log(response);
                setShow(true);

            } catch (error) {
                console.error("Error uploading recording:", error);
            }finally{
                setIsUploading(false);
                // navigate('/MeetingList');
            }

        }
    };

    return (
        <div>
            {isUploading && <div className="uploading-overlay">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>}
            {
                <Toast onClose={() => setShow(false)} show={show} delay={3000} autohide>
                    <Toast.Header>
                        <strong className="me-auto">Meeting Uploaded</strong>
                    </Toast.Header>
                    <Toast.Body>
                        You can find the meeting data in the meetings list
                    </Toast.Body>
                </Toast>
            }
            <h2>Meeting Room: {meetingId}</h2>

            <div className="video-container">
                <video ref={localVideoRef} autoPlay playsInline muted></video>
                <video ref={remoteVideoRef} autoPlay playsInline></video>
            </div>

            <div className="floating-controls">
                <button className="control-btn" onClick={startCall}>
                    <FontAwesomeIcon icon={faEarth} />
                </button>
                <button className="control-btn video-btn" onClick={toggleVideo}>
                    <FontAwesomeIcon icon={!isVideoOn ? faVideoSlash : faVideo} />
                </button>
                <button className="control-btn audio-btn" onClick={toggleAudio}>
                    <FontAwesomeIcon icon={!isAudioOn ? faMicrophoneSlash : faMicrophone} />
                </button>
                <button className="control-btn text-danger" onClick={() => window.location.href = '/'}>
                    <FontAwesomeIcon  icon={faPhone} />
                </button>
                {!isRecording ? (
                    <button className="control-btn record-btn" onClick={startRecording}>
                        <FontAwesomeIcon icon={faRecordVinyl} />
                    </button>
                ) : (
                    <button className="control-btn stop-btn" onClick={stopRecording}>
                        <FontAwesomeIcon icon={faStop} />
                    </button>
                )}
                {(hasRecording || recordedChunks.length > 0) && (
                    <>
                        <button className="control-btn download-btn" onClick={upload}>
                            <FontAwesomeIcon icon={faCloudUpload}/>
                        </button>
                        <button className="control-btn download-btn" onClick={downloadRecording}>
                            <FontAwesomeIcon icon={faCloudDownload}/>
                        </button>
                    </>
                )}
            </div>

            <ul>
                {messages.map((msg, index) => (
                    <li key={index}>{msg}</li>
                ))}
            </ul>
        </div>
    );
};

export default Room;