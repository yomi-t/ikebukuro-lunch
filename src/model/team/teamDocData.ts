import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore"
import { db } from "@/libs/firebase"

export const createTeam = async (name: string) => {
  await addDoc(collection(db, "teams"), { name })
}

export const updateTeamName = async (teamId: string, name: string) => {
  await updateDoc(doc(db, "teams", teamId), { name })
}

export const deleteTeam = async (teamId: string) => {
  await deleteDoc(doc(db, "teams", teamId))
}
