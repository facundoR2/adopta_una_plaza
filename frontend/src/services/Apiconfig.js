export function getServerOrigin() {
  //origen del back sin ningun path para usar n el socket.
  const host = window.location.hostname;
  const port = import.meta.env.VITE_API_PORT || 3000;
  return `http://${host}:${port}`;
}


export function getApiBaseUrl() {
    //origen del back con el path /api para usar en las llamadas fetch.
  return `${getServerOrigin()}/api`;
}
 