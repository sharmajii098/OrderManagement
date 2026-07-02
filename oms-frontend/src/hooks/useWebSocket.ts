import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addNotification } from "../store/slices/notificationSlice";

const useWebSocket = () => {
  const dispatch = useAppDispatch();
  const username = useAppSelector((state) => state.auth.username);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !username) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(
        import.meta.env.VITE_WS_URL ?? "/ws-notifications"
      ),
      reconnectDelay: 5000,
      onConnect: () => {
        // Subscribe to broadcast notifications
        client.subscribe("/topic/notifications", (msg) => {
          try {
            const body = JSON.parse(msg.body);
            dispatch(addNotification({
              message: body.message ?? body.details ?? JSON.stringify(body),
              timestamp: new Date().toISOString(),
            }));
          } catch {
            dispatch(addNotification({ message: msg.body, timestamp: new Date().toISOString() }));
          }
        });

        // Subscribe to user-specific notifications
        client.subscribe(`/topic/notifications/${username}`, (msg) => {
          try {
            const body = JSON.parse(msg.body);
            dispatch(addNotification({
              message: body.message ?? body.details ?? JSON.stringify(body),
              timestamp: new Date().toISOString(),
            }));
          } catch {
            dispatch(addNotification({ message: msg.body, timestamp: new Date().toISOString() }));
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [isAuthenticated, username, dispatch]);
};

export default useWebSocket;
