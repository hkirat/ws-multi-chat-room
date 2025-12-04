const {WebSocketServer} = require("ws");

const wss = new WebSocketServer({port: 3000});

let users = [{
    ws: ws,
    firstName: "harkirat",
    lastName: "singh",
    username: "harkirat",
    subscribedRoom: "class1"
}];

let ctr = 1;

function sendUserCountToRelevantUsers(roomId) {
    let userCount = 0;
    for (let i = 0; i < users.length; i++) {
        if (users[i].rooms.indexOf(roomId) != -1) {
            userCount++;
        }
    }
    
    for (let i = 0; i < users.length; i++) {
        if (users[i].rooms.indexOf(roomId) != -1) {
            users[i].ws.send(JSON.stringify({
                type: "room_members",
                payload: {
                    roomId: roomId,
                    members: [
                        {
                            username: "harkirat",
                            id: "asddsa"
                        }
                    ]
                }
            }))
        }
    }
}

wss.on("connection", (ws) => {
    let id = ctr;
    ctr = ctr + 1;
    users.push({
        id: id,
        ws: ws,
        rooms: []
    });

    ws.on("message", (message) => {
        const parsedData = JSON.parse(message);
        if (parsedData.type === "autneticated") {

        }
        if (parsedData.type === "join_room") {
            const roomId = parsedData.payload.roomId;
            const user = users.find(user => user.id === id);
            if (!user) {

                return;
            }
            if (user.rooms.indexOf(roomId) == -1) {
                user.rooms.push(roomId);
            }
            sendUserCountToRelevantUsers(roomId)
        }
        if (parsedData.type === "leave_room") {
            const roomId = parsedData.payload.roomId;
            const user = users.find(user => user.id === id);
            if (!user) {
                return;
            }
            user.rooms = user.rooms.filter(x => x != roomId);
            sendUserCountToRelevantUsers(roomId)
            
        }
        if (parsedData.type === "send_message") {
            const message = parsedData.payload.message;
            const roomId = parsedData.payload.roomId;
            const user = users.find(u => u.id == id);

            if (user.rooms.indexOf(roomId) === -1) {
                return;
            }

            for (let i = 0; i < users.length; i++) {
                const user = users[i];
                if (user.rooms.indexOf(roomId) != -1) {
                    user.ws.send(JSON.stringify({
                        type: "message",
                        payload: {
                            id: id,
                            message: message,
                            roomId
                        }
                    }));
                }
            }
        }
    })

    ws.on("close", () => {
        const rooms = users.find(u => u.id === id).rooms;
        users = users.filter(x => x.id != id);

        rooms.forEach(room => {
            sendUserCountToRelevantUsers(room)  
        })

    })
})
