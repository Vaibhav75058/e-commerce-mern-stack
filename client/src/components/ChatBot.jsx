import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

const ChatBot = () => {
    const { user } = useAuth();
    return <Conversation key={user?.token || 'guest'} token={user?.token} />;
};

function Conversation({token}) {
    const [open,setOpen]=useState(false);
    const [busy,setBusy]=useState(false);
    const [message,setMessage]=useState("");
    const [messages,setMessages]=useState([{sender:"bot",text:"Hi! Ask about products, prices or your orders."}]);
    const box=React.useRef(null);
    React.useEffect(()=>{
        if(box.current) box.current.scrollTop=box.current.scrollHeight;
    },[open,messages,busy]);
    const sendMessage=async()=>{
        const text=message.trim();
        if (!text || busy) return;
        setMessage("");
        setBusy(true);
        const history=messages.filter(m=>m.sender==="user").slice(-4).map(m=>({type:"user",text:m.text}));
        setMessages(prev=>[...prev,{sender:"user",text}]);
        try {
            const {data}=await axios.post(API_BASE_URL+"/api/chat",{message:text,history},{
                timeout:18000, headers:token?{Authorization:"Bearer "+token}:{}
            });
            setMessages(prev=>[...prev,{sender:"bot",text:data.reply || "No reply. Please retry.",products:data.products}]);
        } catch(err){
            setMessages(prev=>[...prev,{sender:"bot",text:err.response?.data?.reply || "Chat unavailable. Check backend connection and retry."}]);
        } finally { setBusy(false); }
    };
    return (
        <>
            {/* Floating Button */}

            <div
                onClick={() => setOpen(!open)}
                style={{
                    position: "fixed",
                    bottom: "20px",
                    right: "20px",
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    background: "black",
                    color: "white",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    cursor: "pointer",
                    zIndex: 999
                }}
            >
                💬
            </div>

            {/* Chat Window */}

            {
                open && (

                    <div
                        style={{
                            position: "fixed",
                            bottom: "90px",
                            right: "20px",
                            width: "min(350px, calc(100vw - 32px))",
                            height: "min(430px, 75dvh)",
                            background: "white",
                            borderRadius: "10px",
                            boxShadow: "0 0 10px rgba(0,0,0,0.2)",
                            display: "flex",
                            flexDirection: "column",
                            zIndex: 999
                        }}
                    >

                        <div
                            style={{
                                background: "black",
                                color: "white",
                                padding: "15px",
                                borderRadius: "8px",
                            }}
                        >
                            ShopEase Assistant {busy && " · Searching…"}
                        </div>

                        <div ref={box} aria-live="polite" style={{flex: 1,
                                padding: "10px",
                                overflowY: "auto"
                            }}
                        >

                            {
                                messages.map((msg, index) => (

                                    <div
                                        key={index}
                                        style={{
                                            textAlign:
                                                msg.sender === "user"
                                                    ? "right"
                                                    : "left",
                                            marginBottom: "10px"
                                        }}
                                    >

                                        <span
                                            style={{
                                                background:
                                                    msg.sender === "user"
                                                        ? "#007bff"
                                                        : "#eee",

                                                color:
                                                    msg.sender === "user"
                                                        ? "white"
                                                        : "black",

                                                padding: "8px 12px",

                                                borderRadius: "10px",

                                                display: "inline-block"
                                            }}
                                        >
                                            <span style={{whiteSpace:"pre-line",overflowWrap:"anywhere"}}>{msg.text}</span>
                                            {msg.products?.map(p=><div key={p._id}><Link onClick={()=>setOpen(false)} to={"/product/"+p._id}>View {p.name} →</Link></div>)}
                                        </span>

                                    </div>

                                ))
                            }

                        </div>

                        <div
                            style={{
                                display: "flex",
                                padding: "10px",
                                borderTop: "1px solid #ddd"
                            }}
                        >

                            <input
                                type="text" maxLength={400}

                                placeholder="Ask something..."

                                value={message}

                                onChange={(e) =>
                                    setMessage(e.target.value)
                                }

                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        sendMessage();
                                    }
                                }}

                                style={{
                                    flex: 1,
                                    padding: "10px"
                                }}
                            />
                            

                            <button disabled={busy || !message.trim()}
                                onClick={sendMessage}

                                style={{
                                    marginLeft: "10px"
                                }}
                            >
                                Send
                            </button>

                        </div>

                    </div>

                )
            }

        </>
    );
};

export default ChatBot;
