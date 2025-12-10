// import { JwtService } from '@nestjs/jwt';
// import { ConfigService } from '@nestjs/config';
// import { Injectable, OnModuleInit } from '@nestjs/common';
// import { AuthenticatedSocket } from './types/updatedSocket.interface';
// import { WebSocketGateway, OnGatewayConnection, OnGatewayDisconnect, WebSocketServer } from '@nestjs/websockets';
// import { Server } from 'socket.io';

// @Injectable()
// @WebSocketGateway({
//   cors: {
//     origin: '*',
//   },
// })
// export class NotificationGateway
//   implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit
// {
//   @WebSocketServer()
//   server: Server;

//   private userSockets = new Map<number, string>();

//   constructor(
//     private jwtService: JwtService,
//     private configService: ConfigService,
//   ) {}

//   async onModuleInit() {
//     console.log('NotificationGateway initialized');
//   }

//   async handleConnection(client: any) {
//     const tokenWithBearer = client.handshake.auth?.token;
//     const token = tokenWithBearer?.startsWith('Bearer ')
//       ? tokenWithBearer.split(' ')[1]
//       : null;

//     if (!token) {
//       console.log('No token provided');
//       return client.disconnect();
//     }

//     try {
//       const payload = await this.jwtService.verifyAsync(token, {
//         secret: this.configService.get<string>('JWT_SECRET_KEY'),
//       });

//       client.user = payload;
//       this.userSockets.set(payload.user_id, client.id);
//       console.log(`✅ User ${payload.user_id} connected with socket ${client.id}`);
//     } catch (err) {
//       console.log('JWT verification failed:', err.message);
//       client.disconnect();
//     }
//   }

//   handleDisconnect(client: AuthenticatedSocket) {
//     for (const [userId, socketId] of this.userSockets.entries()) {
//       if (socketId === client.id) {
//         this.userSockets.delete(userId);
//         console.log(`❌ User ${userId} disconnected`);
//         break;
//       }
//     }
//   }

//   sendNotificationToUser(userId: number, payload: any) {
//     const socketId = this.userSockets.get(userId);
//     if (socketId) {
//       console.log(`📨 Sending notification to user ${userId}`);
//       this.server.to(socketId).emit('notification', payload);
//     } else {
//       console.log(`⚠️ No active socket found for user ${userId}`);
//     }
//   }
// }


import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { AuthenticatedSocket } from './types/updatedSocket.interface';
import { WebSocketGateway, OnGatewayConnection, OnGatewayDisconnect, WebSocketServer, SubscribeMessage } from '@nestjs/websockets';
import { Server } from 'socket.io';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, string>();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async onModuleInit() {
    console.log('NotificationGateway initialized');
  }

  async handleConnection(client: any) {
    const tokenWithBearer = client.handshake.auth?.token;
    const token = tokenWithBearer?.startsWith('Bearer ') ? tokenWithBearer.split(' ')[1] : null;

    if (!token) {
      console.log('No token provided');
      return client.disconnect();
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET_KEY'),
      });

      client.user = payload;
      this.userSockets.set(payload.user_id, client.id);
      console.log(`✅ User ${payload.user_id} connected with socket ${client.id}`);

      client.join(`user_${payload.user_id}`);
    } catch (err) {
      console.log('JWT verification failed:', err.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        console.log(`❌ User ${userId} disconnected`);
        break;
      }
    }
  }

  sendNotificationToUser(userId: string, payload: any) {
    this.server.to(`user_${userId}`).emit('notification', payload);
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(userId: string, roomName: string) {
    const socketId = this.userSockets.get(userId);
    if (!socketId) {
      console.log(`No socket found for user ${userId}`);
      return;
    }

    const client = this.server.sockets.sockets.get(socketId);
    if (!client) {
      console.log(`Socket instance not found for socketId ${socketId}`);
      return;
    }
    if (!roomName) {
      client.emit('error', 'Room name is required');
      return;
    }
    client.join(roomName);
    client.emit('joinedRoom', roomName);
    console.log(`User ${userId} joined room ${roomName}`);
  }

  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(client: AuthenticatedSocket, roomName: string) {
    if (!roomName) {
      client.emit('error', 'Room name is required');
      return;
    }
    client.leave(roomName);
    client.emit('leftRoom', roomName);
    console.log(`User ${client.user.id} left room ${roomName}`);
  }

  // @SubscribeMessage('leaveAllRooms')
  // async handleLeaveAllRooms(userId:number) { 
  //   const client = this.userSockets[userId];
  //   const rooms = this.server.sockets.adapter.rooms;
  //   const socketRooms = this.server.sockets.sockets.get(client.id)?.rooms || new Set();

  //   // Leave all rooms except personal user room
  //   for (const room of socketRooms) {
  //     if (room !== client.id && room !== `user_${client.user.id}`) {
  //       client.leave(room);
  //       console.log(`User ${client.user.id} left room ${room}`);
  //     }
  //   }
  //   client.emit('leftAllRooms');
  // }
  @SubscribeMessage('leaveAllRooms')
  async handleLeaveAllRooms(userId: string) {
    const socketId = this.userSockets.get(userId);
    if (!socketId) {
      console.log(`No socket found for user ${userId}`);
      return;
    }

    const clientSocket = this.server.sockets.sockets.get(socketId);
    if (!clientSocket) {
      console.log(`Socket instance not found for socketId ${socketId}`);
      return;
    }

    const socketRooms = clientSocket.rooms || new Set();

    // Leave all rooms except personal user room and socket's own room
    for (const room of socketRooms) {
      if (room !== socketId && room !== `user_${userId}`) {
        clientSocket.leave(room);
        console.log(`User ${userId} left room ${room}`);
      }
    }
    clientSocket.emit('leftAllRooms');
  }


  @SubscribeMessage('sendMessageToRoom')
  // async handleMessageToRoom(userId: number, data: { room: string; message: any, role: string }) {
  //   const socketId = this.userSockets.get(userId);
  //   if (!socketId) {
  //     console.log(`No socket found for user ${userId}`);
  //     return;
  //   }

  //   const client = this.server.sockets.sockets.get(socketId);
  //   if (!client) {
  //     console.log(`Socket instance not found for socketId ${socketId}`);
  //     return;
  //   }
  //   const { room, message, role } = data;
  //   if (!room || !message) {
  //     client.emit('error', 'Room and message are required');
  //     return;
  //   }

  //   // Check if room exists and has connected sockets
  //   const roomInfo = this.server.sockets.adapter.rooms.get(room);
  //   if (!roomInfo || roomInfo.size === 1) {
  //     return;
  //   }

  //   console.log(`User ${userId} sending message to room ${room}:`, message);

  //   client.to(room).emit('roomMessage', message);
  // }
  async handleMessageToRoom(userId: string, data: { room: string; message: any; role: string }) {
    const socketId = this.userSockets.get(userId);
    if (!socketId) {
      console.log(`No socket found for user ${userId}`);
      return;
    }

    const client = this.server.sockets.sockets.get(socketId);
    if (!client) {
      console.log(`Socket instance not found for socketId ${socketId}`);
      return;
    }

    const { room, message, role } = data;
    if (!room || !message) {
      client.emit('error', 'Room and message are required');
      return;
    }

    // Check if socket is already in the room
    const roomInfo = this.server.sockets.adapter.rooms.get(room);
    const isInRoom = roomInfo ? roomInfo.has(socketId) : false;

    if (!isInRoom) {
      await client.join(room);
      console.log(`User ${userId} joined room ${room}`);
    }

    // If room doesn't exist or only contains the sender, don't broadcast
    if (!roomInfo || roomInfo.size === 1) {
      return;
    }

    console.log(`User ${userId} sending message to room ${room}:`, message);

    client.to(room).emit('roomMessage', message);
  }
}

