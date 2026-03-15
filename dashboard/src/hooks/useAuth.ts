import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchMe, login, logout } from "../app/authSlice";

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { token, user, status, error } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchMe());
    }
  }, [dispatch, token, user]);

  const signIn = useCallback(
    async (phone: string, password: string) => {
      const result = await dispatch(login({ phone, password }));
      return result;
    },
    [dispatch]
  );

  const signOut = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  return { token, user, status, error, signIn, signOut };
};

