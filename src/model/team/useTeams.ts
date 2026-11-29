import { Team } from "@/data/Team"
import { db } from "@/libs/firebase"
import { collection, onSnapshot } from "firebase/firestore"
import { useEffect, useState } from "react"
import { useUserValue } from "@/context/UserContext"

export const useTeams = () => {
  const user = useUserValue()
  const [teams, setTeams] = useState<Team[]>([])
  const uid = user?.uid

  useEffect(() => {
    if (!uid) {
      return
    }
    const unsubscribe = onSnapshot(collection(db, "teams"), (snapshot) => {
      const newTeams: Team[] = snapshot.docs.map((document) => ({
        id: document.id,
        name: document.data().name ?? ""
      }))
      newTeams.sort((a, b) => a.name.localeCompare(b.name, "ja"))
      setTeams(newTeams)
    })

    return unsubscribe
  }, [uid])

  return teams
}
