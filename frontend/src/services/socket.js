import { io } from "socket.io-client";
import { getServerOrigin } from "./Apiconfig";

let socket = null;

//devuelve unica conexxion de socket.io compoartida por la app.

export function getSocket() {
    if (!socket) {
        socket = io(getServerOrigin());
    }
    return socket;
}