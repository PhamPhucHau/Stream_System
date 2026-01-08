// Room Page - Placeholder
import React from 'react';
import { useParams } from 'react-router-dom';

const RoomPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();

  return (
    <div>
      <h1>Room {roomId}</h1>
      <p>Room page - to be implemented</p>
    </div>
  );
};

export default RoomPage;

