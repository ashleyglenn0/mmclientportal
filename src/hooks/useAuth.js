import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebase";

export function useAuth() {
  const [user,        setUser]        = useState(undefined); // undefined = loading
  const [clientRecord, setClientRecord] = useState(null);
  const [loadingClient, setLoadingClient] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        setLoadingClient(true);
        // Find pipeline record where portal_client_email matches
        const snap = await getDocs(query(
          collection(db, "pipeline"),
          where("portal_client_email", "==", u.email)
        ));
        // Fallback: match on contact_email or email
        if (!snap.empty) {
          setClientRecord({ id: snap.docs[0].id, ...snap.docs[0].data() });
        } else {
          const snap2 = await getDocs(query(
            collection(db, "pipeline"),
            where("contact_email", "==", u.email)
          ));
          if (!snap2.empty) {
            setClientRecord({ id: snap2.docs[0].id, ...snap2.docs[0].data() });
          } else {
            // Try email field
            const snap3 = await getDocs(query(
              collection(db, "pipeline"),
              where("email", "==", u.email)
            ));
            setClientRecord(snap3.empty ? null : { id: snap3.docs[0].id, ...snap3.docs[0].data() });
          }
        }
        setLoadingClient(false);
      } else {
        setClientRecord(null);
      }
    });
    return unsub;
  }, []);

  return { user, clientRecord, loadingClient };
}
