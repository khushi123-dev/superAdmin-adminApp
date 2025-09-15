const { Server } = require("socket.io");

const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5008"
];
let io;
function initialize(server) {
    io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            allowedHeaders: ["X-Total-Count"],
            credentials: true,
        },
    });
    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);
        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
        });
    });
}
function getIo() {
    if (!io) throw new Error("Socket.io is not initialized");
    return io;
}

module.exports = { initialize, getIo };
