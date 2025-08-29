export function connect(url:string){
  const ws = new WebSocket(url)
  return ws
}
