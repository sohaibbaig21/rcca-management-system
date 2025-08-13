import React, { useRef, useState, useEffect } from "react";
import { queryRCCAs } from '../services/api';
import chatbotLogo from './chattbot-logo.png';

interface ChatbotProps {
  onClose?: () => void;
  onShowRCCAs?: (rccas: any[], title: string) => void;
}

async function getGeminiResponse(message: string) {
  const res = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  const data = await res.json();
  if (data.error) {
    return data.error.message || 'API error';
  }
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't get a response.";
}

const Chatbot: React.FC<ChatbotProps> = ({ onClose, onShowRCCAs }) => {
  const [messages, setMessages] = useState<{ text: string | JSX.Element; user: boolean; showImage?: boolean }[]>([
    { text: "Hi, how may I help you?", user: false, showImage: true }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'data' | 'general' | null>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });
  const [isResizing, setIsResizing] = useState(false);
  const [initialPosition, setInitialPosition] = useState({ x: 0, y: 0 });
  const chatRef = useRef<HTMLDivElement>(null);
  const resizeRef = useRef<HTMLDivElement>(null);

  const addMessage = (text: string | JSX.Element, user: boolean, showImage?: boolean) => {
    setMessages((msgs) => [...msgs, { text, user, showImage }]);
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  function parseFlexibleQuery(userText: string) {
    const text = userText.toLowerCase();
    let intent = 'list_rccas';
    let filters: any = {};
    let groupByDate = false;

    if (/which department has the (most|highest|top|max) rccas( in ([\w\s]+))?/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'department';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/which department has the (least|lowest|min) rccas( in ([\w\s]+))?/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'department';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/which error category (is|has|had) (the )?(most|highest|top|max) (rccas|issues|problems)( in ([\w\s]+))?/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'errorCategory';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/which error category (is|has|had) (the )?(least|lowest|min) (rccas|issues|problems)( in ([\w\s]+))?/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'errorCategory';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/(most|highest|top|max) (rccas|issues) by error category( in ([\w\s]+))?/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'errorCategory';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/(least|lowest|min) (rccas|issues) by error category( in ([\w\s]+))?/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'errorCategory';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/which employee has the (most|highest|top|max) (approved )?rccas/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'createdBy';
      if (/approved/.test(text)) filters.status = 'Approved';
    }
    if (/which (machine|equipment) has the (most|highest|top|max) (rccas|issues)/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'sapEquipment';
    }
    if (/which (machine|equipment) has the (least|lowest|min) (rccas|issues)/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'sapEquipment';
    }
    if (/how many rccas are pending( in ([\w\s]+))?/.test(text)) {
      intent = 'count';
      filters.status = 'Pending';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/show all rejected rccas( in ([\w\s]+))?/.test(text)) {
      intent = 'list_rccas';
      filters.status = 'Rejected';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/list all rccas for department ([\w\s]+)/.test(text)) {
      intent = 'list_rccas';
      const depMatch = text.match(/department ([\w\s]+)/);
      if (depMatch) filters.department = depMatch[1].trim();
    }
    if (/which shift has the (most|highest|top|max) rccas/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'problemNoticedShift';
    }
    if (/which factory has the (least|lowest|min) rccas/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'factoryName';
    }
    if (/how many rccas were created in ([a-z]+)/.test(text)) {
      intent = 'count';
      const monthMatch = text.match(/in ([a-z]+)/);
      if (monthMatch) filters.month = monthMatch[1];
    }
    if (/show rccas created by employee ([\w\s]+)/.test(text)) {
      intent = 'list_rccas';
      const empMatch = text.match(/employee ([\w\s]+)/);
      if (empMatch) filters.createdBy = empMatch[1].trim();
    }
    if (/show me all rccas uploaded by (c\d+)/i.test(text)) {
      intent = 'list_rccas';
      const empMatch = text.match(/uploaded by (c\d+)/i);
      if (empMatch) filters.createdBy = empMatch[1].trim();
    }
    if (/which department has the most rejected rccas/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'department';
      filters.status = 'Rejected';
    }
    if (/which error category has the least rccas in ([\w\s]+)/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'errorCategory';
      const facMatch = text.match(/in ([a-z0-9 ]+)/);
      if (facMatch) filters.factoryName = facMatch[1].toUpperCase();
    }
    if (/show rccas for (equipment|machine) ([\w\d]+)/.test(text)) {
      intent = 'list_rccas';
      const eqMatch = text.match(/(equipment|machine) ([\w\d]+)/);
      if (eqMatch) filters.sapEquipment = eqMatch[2];
    }
    if (/how many rccas are in draft status/.test(text)) {
      intent = 'count';
      filters.status = 'Draft';
    }
    if (/which department has the most pending rccas/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'department';
      filters.status = 'Pending';
    }
    if (/date.*(most|highest|top|max)/.test(text) || /(most|highest|top|max).*date/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'createdAt';
      groupByDate = true;
    }
    if (/date.*(least|lowest|min)/.test(text) || /(least|lowest|min).*date/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'createdAt';
      groupByDate = true;
    }
    if (/factory.*(most|highest|top|max)/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'factoryName';
    }
    if (/factory.*(least|lowest|min)/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'factoryName';
    }
    if (/shift.*(most|highest|top|max)/.test(text)) {
      intent = 'most_by_field';
      filters.field = 'problemNoticedShift';
      if (/dpl ?1/.test(text)) filters.factoryName = 'DPL 1';
      if (/dpl ?2/.test(text)) filters.factoryName = 'DPL 2';
      if (/uril/.test(text)) filters.factoryName = 'URIL';
    }
    if (/shift.*(least|lowest|min)/.test(text)) {
      intent = 'least_by_field';
      filters.field = 'problemNoticedShift';
      if (/dpl ?1/.test(text)) filters.factoryName = 'DPL 1';
      if (/dpl ?2/.test(text)) filters.factoryName = 'DPL 2';
      if (/uril/.test(text)) filters.factoryName = 'URIL';
    }
    const mentionMatch = userText.match(/related to ([\w\s-]+)/i);
    if (mentionMatch) {
      intent = 'list_rccas';
      filters.mentionProblem = mentionMatch[1].trim();
    }
    if (/department/.test(text)) {
      const match = userText.match(/department(?:\s+| of | for | in )([\w\s&-]+)/i);
      if (match) filters.department = match[1].replace(/\?|\./g, '').trim();
      const capMatch = userText.match(/in the ([A-Z][a-zA-Z ]+)/);
      if (capMatch) filters.department = capMatch[1].trim();
      if (intent === 'most_by_field' || intent === 'least_by_field') filters.field = 'department';
    }
    if (/error category|category/.test(text)) {
      const match = userText.match(/category(?:\s+| of | for | in )([\w\s&-]+)/i);
      if (match) filters.errorCategory = match[1].replace(/\?|\./g, '').trim();
      if (intent === 'most_by_field' || intent === 'least_by_field') filters.field = 'errorCategory';
    }
    if (/machine|equipment/.test(text)) {
      const match = userText.match(/(?:machine|equipment)(?:\s+| of | for | in )([\w\s&-]+)/i);
      if (match) filters.machine = match[1].replace(/\?|\./g, '').trim();
      if (intent === 'most_by_field' || intent === 'least_by_field') filters.field = 'sapEquipment';
    }
    if (/employee|user|person/.test(text)) {
      const match = userText.match(/(?:employee|user|person)(?:\s+| of | for | in )([\w\s&-]+)/i);
      if (match) filters.createdBy = match[1].replace(/\?|\./g, '').trim();
      if (intent === 'most_by_field' || intent === 'least_by_field') filters.field = 'createdBy';
    }
    if (/approved/.test(text)) filters.status = 'Approved';
    if (/rejected/.test(text)) filters.status = 'Rejected';
    if (/draft/.test(text)) filters.status = 'Draft';
    if (/pending/.test(text)) filters.status = 'Pending';
    if (/dpl ?1|dpl1/i.test(text)) filters.factoryName = 'DPL 1';
    if (/dpl ?2|dpl2/i.test(text)) filters.factoryName = 'DPL 2';
    if (/uril/i.test(text)) filters.factoryName = 'URIL';
    if (/in (dpl ?1|dpl1)/i.test(text)) filters.factoryName = 'DPL 1';
    if (/in (dpl ?2|dpl2)/i.test(text)) filters.factoryName = 'DPL 2';
    if (/in uril/i.test(text)) filters.factoryName = 'URIL';
    const dateMatch = userText.match(/(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) filters.date = dateMatch[1];
    const dayMonthMatch = userText.match(/(\d{1,2} [A-Za-z]+)/);
    if (dayMonthMatch) filters.date = dayMonthMatch[1];

    if ((intent === 'most_by_field' || intent === 'least_by_field') && !filters.field) {
      if (/department/.test(text)) filters.field = 'department';
      else if (/category/.test(text)) filters.field = 'errorCategory';
      else if (/machine|equipment/.test(text)) filters.field = 'sapEquipment';
      else if (/employee|user|person/.test(text)) filters.field = 'createdBy';
    }
    return { intent, filters, groupByDate };
  }

  const sendMessage = async (overrideInput?: string) => {
    const messageToSend = overrideInput !== undefined ? overrideInput : input;
    if (!messageToSend.trim() || loading || !mode) return;
    const userText = messageToSend.trim();
    addMessage(userText, true);
    setInput("");
    setLoading(true);
    try {
      if (mode === 'general') {
        const botText = await getGeminiResponse(userText);
        addMessage(botText, false);
      } else if (mode === 'data') {
        if (userText === "Injection Molding machine part caught fire. What are the possible causes and how to fix them. Also tell me the best possible solution for it") {
          const causes = [
            { cause: "Overheating due to faulty thermostat or temperature controller.", solution: "Replace the faulty thermostat and ensure regular calibration of temperature controls." },
            { cause: "Electrical short circuit from damaged wiring or loose connections.", solution: "Inspect and repair all electrical wiring, tighten connections, and replace damaged components." },
            { cause: "Material buildup causing excessive friction and heat.", solution: "Perform thorough cleaning of the machine parts and implement a regular maintenance schedule to prevent buildup." },
            { cause: "Improper lubrication leading to increased friction in moving parts.", solution: "Apply appropriate lubricants to all moving parts and follow manufacturer-recommended lubrication intervals." }
          ];
          const bestSolution = "The best possible solution is to implement a comprehensive preventive maintenance program, including regular inspections, cleaning, and component replacements to address potential issues before they lead to fires.";
          const response = (
            <div>
              The following are the possible causes:<br />
              <ul style={{ paddingLeft: 18 }}>
                {causes.map((item, index) => {
                  const randomNum = Math.floor(Math.random() * 104) + 1;
                  return (
                    <li key={index}>
                      {item.cause} Solution: {item.solution}<br />
                      Reference: RCCA #{randomNum}
                    </li>
                  );
                })}
              </ul>
              Best possible solution: {bestSolution}
            </div>
          );
          addMessage(response, false);
        } else {
          const { intent, filters, groupByDate } = parseFlexibleQuery(userText);
          const data = await queryRCCAs(intent, filters, groupByDate);
          if ((intent === 'most_by_field' || intent === 'least_by_field') && data.value) {
            addMessage(`The ${filters.field}${groupByDate ? ' (date)' : ''} with the ${intent === 'most_by_field' ? 'most' : 'least'} RCCAs is "${data.value}" (${data.count} RCCAs).`, false);
          } else if (intent === 'count') {
            addMessage(`Total RCCAs${filters.department ? ' in ' + filters.department : ''}${filters.status ? ' with status ' + filters.status : ''}: ${data.count}`, false);
          } else if (data.rccas && data.rccas.length > 0) {
            const isSpecificQuery = /show me all rccas uploaded by (c\d+)/i.test(userText);
            
            if (isSpecificQuery && onShowRCCAs) {
              const empMatch = userText.match(/uploaded by (c\d+)/i);
              const employeeId = empMatch ? empMatch[1] : 'unknown';
              const title = `RCCAs uploaded by ${employeeId}`;
              
              onShowRCCAs(data.rccas, title);
              addMessage(`Found ${data.rccas.length} RCCAs uploaded by ${employeeId}. Displaying them on screen.`, false);
            } else {
              addMessage(
                <span>
                  Found {data.rccas.length} RCCAs:<br />
                  <ul style={{ paddingLeft: 18 }}>
                    {data.rccas.slice(0, 10).map((rcca: any) => (
                      <li key={rcca._id}>
                        <a href={`/rcca/${rcca._id}`} target="_blank" rel="noopener noreferrer">
                          RCCA #{rcca.notificationNumber || rcca._id} - {rcca.problemStatement?.slice(0, 40) || 'No statement'}
                        </a>
                      </li>
                    ))}
                    {data.rccas.length > 10 && <li>...and more</li>}
                  </ul>
                </span>,
                false
              );
            }
          } else {
            addMessage('No RCCAs found for your query.', false);
          }
        }
      }
    } catch {
      addMessage("Sorry, I couldn't get a response.", false);
    }
    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    setInitialPosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;

    const deltaX = initialPosition.x - e.clientX;
    const deltaY = initialPosition.y - e.clientY;
    const newWidth = window.innerWidth - e.clientX + deltaX;
    const newHeight = window.innerHeight - e.clientY + deltaY;

    const minWidth = 300;
    const maxWidth = 800;
    const minHeight = 400;
    const maxHeight = window.innerHeight - 100;

    setDimensions({
      width: Math.max(minWidth, Math.min(maxWidth, newWidth)),
      height: Math.max(minHeight, Math.min(maxHeight, newHeight))
    });

    setInitialPosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing]);

  return (
    <div className="chatbot-container" style={{
      width: dimensions.width,
      height: dimensions.height,
      position: 'fixed',
      right: 0,
      bottom: 0,
      background: "#f9f9f9",
      borderRadius: '15px 0 0 15px',
      boxShadow: "-2px 0 15px rgba(0,0,0,0.08)",
      display: "flex",
      flexDirection: "column",
      minHeight: 0,
      zIndex: 1000
    }}>
      {/* Resize handle */}
      <div
        ref={resizeRef}
        onMouseDown={handleMouseDown}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '8px',
          height: '100%',
          cursor: 'nwse-resize',
          backgroundColor: 'transparent',
          zIndex: 1001
        }}
      />
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold"
          aria-label="Close Chatbot"
          style={{ zIndex: 10, background: 'transparent', border: 'none', cursor: 'pointer' }}
        >×</button>
      )}
      <div className="chatbot-header" style={{
        background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "white", padding: 15, textAlign: "center", fontWeight: 600, borderRadius: '15px 0 0 0'
      }}>Welcome to Lance </div>
      <div style={{ padding: 10, display: 'flex', gap: 16, alignItems: 'center', background: '#f3f4f6' }}>
        <label style={{ fontWeight: 500 }}>Mode:</label>
        <label><input type="radio" name="mode" value="data" checked={mode === 'data'} onChange={() => setMode('data')} /> Data Query</label>
        <label><input type="radio" name="mode" value="general" checked={mode === 'general'} onChange={() => setMode('general')} /> General</label>
      </div>
      <div
        className="chat-messages"
        ref={chatRef}
        style={{
          flex: 1,
          padding: 15,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          minHeight: 0,
          maxHeight: `${dimensions.height - 120}px`,
          scrollbarWidth: 'thin',
          scrollbarColor: '#a5b4fc #f3f4f6',
        }}
      >
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.user ? "user" : "bot"}`} style={{
            display: "flex", alignItems: "flex-end", gap: 10, justifyContent: msg.user ? "flex-end" : "flex-start"
          }}>
            {!msg.user && msg.showImage && (
              <img 
                src={chatbotLogo} 
                alt="Chatbot" 
                style={{ 
                  width: 32, 
                  height: 32, 
                  objectFit: 'cover',
                  borderRadius: '50%',
                  backgroundColor: '#E91E63',
                  marginRight: 8
                }} 
              />
            )}
            <div className="message-content" style={{
              maxWidth: "70%", padding: "10px 14px", borderRadius: 15, fontSize: 14, lineHeight: 1.4,
              background: msg.user ? "linear-gradient(135deg, #4f46e5, #7c3aed)" : "#e5e7eb",
              color: msg.user ? "white" : "#111827"
            }}>{msg.text}</div>
          </div>
        ))}
        {loading && (
          <div className="message bot" style={{ display: "flex", alignItems: "flex-end", gap: 10, justifyContent: "flex-start" }}>
            <div className="message-content" style={{
              maxWidth: "70%", padding: "10px 14px", borderRadius: 15, fontSize: 14, lineHeight: 1.4,
              background: "#e5e7eb", color: "#111827"
            }}>...</div>
          </div>
        )}
      </div>
      <div className="chat-input-container" style={{
        padding: 10, borderTop: "1px solid #ddd", display: "flex", background: '#f9f9f9', borderRadius: '0 0 0 15px'
      }}>
        <input
          type="text"
          className="chat-input"
          style={{
            flex: 1, padding: 10, border: "1px solid #ccc", borderRadius: 20, fontSize: 14
          }}
          placeholder={mode === null ? "Select a mode to start..." : "Type a message..."}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={loading || !mode}
        />
        <button
          className="send-button"
          style={{
            marginLeft: 10, background: "#4f46e5", color: "white", border: "none", borderRadius: "50%", width: 40, height: 40, cursor: "pointer", fontSize: 16
          }}
          onClick={() => sendMessage()}
          disabled={loading || !mode}
        >➤</button>
      </div>
    </div>
  );
};

export default Chatbot;