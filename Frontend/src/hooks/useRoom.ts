// useRoom Hook - Quản lý room lifecycle
import { useEffect, useRef } from 'react';
import { useRoomStore } from '@/store';
import { roomService } from '@/modules/room';
import { socketService } from '@/services';
import type { Room } from '@/types';

export const useRoom = (roomId?: string) => {
  const { currentRoom, status, setCurrentRoom, setStatus, updateRoom } = useRoomStore();
  const roomIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!roomId) return;

    roomIdRef.current = roomId;

    const loadRoom = async () => {
      try {
        setStatus('connecting');
        const room = await roomService.getRoom(roomId);
        setCurrentRoom(room);
        setStatus('connected');
      } catch (error) {
        console.error('Failed to load room:', error);
        setStatus('error');
      }
    };

    loadRoom();

    // Setup socket listeners
    const handleUserJoined = (data: { userId: string }) => {
      if (roomIdRef.current === roomId) {
        updateRoom({
          currentParticipants: (currentRoom?.currentParticipants || 0) + 1,
        });
      }
    };

    const handleUserLeft = (data: { userId: string }) => {
      if (roomIdRef.current === roomId) {
        updateRoom({
          currentParticipants: Math.max((currentRoom?.currentParticipants || 1) - 1, 0),
        });
      }
    };

    const handleRoomUpdated = (data: Partial<Room>) => {
      if (roomIdRef.current === roomId) {
        updateRoom(data);
      }
    };

    socketService.on('room:user-joined', handleUserJoined);
    socketService.on('room:user-left', handleUserLeft);
    socketService.on('room:updated', handleRoomUpdated);

    return () => {
      socketService.off('room:user-joined', handleUserJoined);
      socketService.off('room:user-left', handleUserLeft);
      socketService.off('room:updated', handleRoomUpdated);
    };
  }, [roomId, currentRoom, setCurrentRoom, setStatus, updateRoom]);

  const joinRoom = async (id: string) => {
    try {
      setStatus('connecting');
      const room = await roomService.joinRoom(id);
      setCurrentRoom(room);
      setStatus('connected');
      return room;
    } catch (error) {
      setStatus('error');
      throw error;
    }
  };

  const leaveRoom = async () => {
    if (!currentRoom) return;
    
    try {
      await roomService.leaveRoom(currentRoom.id);
      setStatus('idle');
    } catch (error) {
      console.error('Failed to leave room:', error);
    }
  };

  return {
    room: currentRoom,
    status,
    joinRoom,
    leaveRoom,
  };
};

