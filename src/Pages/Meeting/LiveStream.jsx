import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";

const SIGNALR_URL = "https://localhost:7236/streamHub"; // Your backend URL

function LiveStream() {
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const [peerConnection, setPeerConnection] = useState(null);
    const [connection, setConnection] = useState(null);
    const [streaming, setStreaming] = useState(false);

    useEffect(() => {
        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(SIGNALR_URL)
            .withAutomaticReconnect()
            .build();

        newConnection.start()
            .then(() => console.log("✅ Connected to SignalR"))
            .catch(err => console.error("❌ SignalR connection failed", err));

        setConnection(newConnection);

        const pc = new RTCPeerConnection({
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        });

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                console.log("📡 Sending ICE Candidate:", event.candidate);
                newConnection.invoke("SendIceCandidate", "receiver", JSON.stringify(event.candidate));
            }
        };

        pc.ontrack = (event) => {
            console.log("🎥 Receiving Remote Stream");
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = event.streams[0];
            }
        };

        newConnection.on("ReceiveOffer", async (offer) => {
            console.log("📩 Received Offer:", offer);
            await pc.setRemoteDescription(new RTCSessionDescription(JSON.parse(offer)));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            newConnection.invoke("SendAnswer", "sender", JSON.stringify(answer));
        });

        newConnection.on("ReceiveAnswer", async (answer) => {
            console.log("📩 Received Answer:", answer);
            await pc.setRemoteDescription(new RTCSessionDescription(JSON.parse(answer)));
        });

        newConnection.on("ReceiveIceCandidate", async (candidate) => {
            console.log("📩 Received ICE Candidate:", candidate);
            await pc.addIceCandidate(new RTCIceCandidate(JSON.parse(candidate)));
        });

        setPeerConnection(pc);

        return () => {
            newConnection.stop();
            pc.close();
        };
    }, []);

    const startStreaming = async () => {
        if (!peerConnection) return;

        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideoRef.current.srcObject = stream;
        stream.getTracks().forEach((track) => peerConnection.addTrack(track, stream));

        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        connection.invoke("SendOffer", "receiver", JSON.stringify(offer));

        setStreaming(true);
    };

    return (
        <div>
            <h2>Live Stream</h2>
            <video ref={localVideoRef} autoPlay playsInline muted />
            <video ref={remoteVideoRef} autoPlay playsInline />
            <button onClick={startStreaming} disabled={streaming}>Start Streaming</button>
        </div>
    );
}

export default LiveStream;
