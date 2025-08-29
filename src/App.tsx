import React, { useEffect, useMemo, useRef, useState } from 'react'
import Lobby from './components/Lobby'
import GameRound from './components/GameRound'
import Leaderboard from './components/Leaderboard'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8787'

type Screen = 'home'|'lobby'|'game'|'end'

export default function App(){
  const [screen, setScreen] = useState<Screen>('home')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [playerId, setPlayerId] = useState('')
  const [hostId, setHostId] = useState('')
  const [players, setPlayers] = useState<any[]>([])
  const [category, setCategory] = useState('Mixed Bag')
  const [round, setRound] = useState(0)
  const [question, setQuestion] = useState<any>(null)
  const [startTime, setStartTime] = useState<number>(0)
  const [leaderboard, setLeaderboard] = useState<any[]>([])

  const ws = useRef<WebSocket|null>(null)

  function send(m:any){ ws.current?.send(JSON.stringify(m)) }

  function connect(){
    ws.current = new WebSocket(WS_URL.replace('http','ws'))
    ws.current.onmessage = ev => {
      const m = JSON.parse(ev.data)
      if(m.type==='CREATED'){ setCode(m.code); setPlayerId(m.playerId); setHostId(m.playerId); setScreen('lobby') }
      if(m.type==='JOINED'){ setCode(m.code); setPlayerId(m.playerId); setHostId(m.hostId); setScreen('lobby') }
      if(m.type==='LOBBY_UPDATE'){ setPlayers(m.players) }
      if(m.type==='CATEGORY'){ setCategory(m.category) }
      if(m.type==='ROUND_START'){ setRound(m.round); setQuestion(m.question); setStartTime(m.startTime); setScreen('game') }
      if(m.type==='ROUND_RESULT'){ setLeaderboard(m.leaderboard); setQuestion((q:any)=> q ? {...q, fun_fact:m.fun_fact} : q); }
      if(m.type==='GAME_END'){ setLeaderboard(m.leaderboard); setScreen('end') }
    }
  }

  useEffect(()=>{ connect(); return ()=> ws.current?.close() },[])

  const isHost = hostId && hostId===playerId

  if(screen==='home') return (
    <div className='container'>
      <div className='card grid'>
        <h1>FaceOff</h1>
        <input placeholder='Your nickname' value={name} onChange={e=>setName(e.target.value)} />
        <div className='grid' style={{gridTemplateColumns:'1fr 1fr'}}>
          <button className='btn' onClick={()=> send({type:'CREATE', name})}>Create game</button>
          <div style={{display:'flex', gap:8}}>
            <input placeholder='Code' value={code} onChange={e=>setCode(e.target.value.toUpperCase())} />
            <button className='btn' onClick={()=> send({type:'JOIN', code, name})}>Join</button>
          </div>
        </div>
        <p className='small muted'>No login. Share the code with up to 5 friends.</p>
      </div>
    </div>
  )

  if(screen==='lobby') return (
    <div className='container'>
      <div className='card grid'>
        <h2>Lobby • Code {code}</h2>
        <div className='grid'>
          <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
            {players.map(p=> <span key={p.id} className='player'>{p.name} {p.ready?'✅':'⏳'}</span>)}
          </div>
          {isHost && (
            <div>
              <label>Category: </label>
              <select value={category} onChange={e=> send({type:'SET_CATEGORY', category:e.target.value})}>
                {['Athletes','Politicians','Historical Figures','Artists & Creatives','Scientists','Mixed Bag'].map(c=> <option key={c}>{c}</option>)}
              </select>
            </div>
          )}
          <div style={{display:'flex', gap:8}}>
            <button className='btn secondary' onClick={()=> send({type:'READY', ready:true})}>I'm Ready</button>
            {isHost && <button className='btn' onClick={()=> send({type:'START'})}>Start</button>}
          </div>
        </div>
      </div>
    </div>
  )

  if(screen==='game') return (
    <GameRound question={question} startTime={startTime} onAnswer={(choice)=> send({type:'ANSWER', choice})} />
  )

  if(screen==='end') return (
    <div className='container'>
      <div className='card'>
        <h2>Final leaderboard</h2>
        {leaderboard.map((p,i)=> <div key={p.id} className='leader'><span>#{i+1} {p.name}</span><b>{p.score}</b></div>)}
        <div style={{marginTop:12, display:'flex', gap:8}}>
          <button className='btn' onClick={()=>{ setScreen('lobby'); }}>Play again</button>
        </div>
      </div>
    </div>
  )

  return null
}
