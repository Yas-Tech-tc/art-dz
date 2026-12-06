import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useGetMeQuery } from "../api/api";
import { selectToken, setUser } from "../store/authSlice";

export default function SessionCheck() {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const { data: user } = useGetMeQuery(undefined, { skip: !token });

  useEffect(() => {
    if (user) dispatch(setUser(user));
  }, [user, dispatch]);

  return null;
}