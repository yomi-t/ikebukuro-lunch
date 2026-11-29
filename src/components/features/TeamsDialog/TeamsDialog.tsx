"use client"

import React, { useState } from "react"
import styles from "./style.module.css"
import Dialog from "@/components/ui/Dialog"
import Spacer from "@/components/ui/Spacer"
import { useTeams } from "@/model/team/useTeams"
import { createTeam, deleteTeam, updateTeamName } from "@/model/team/teamDocData"

export default function TeamsDialog() {
  const [isOpenDialog, setIsOpenDialog] = useState<boolean>(false)
  const [newName, setNewName] = useState<string>("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState<string>("")
  const teams = useTeams()

  const onClickAdd = async () => {
    const name = newName.trim()
    if (name === "") {
      return
    }
    setNewName("")
    await createTeam(name)
  }

  const onClickSaveEdit = async () => {
    const name = editingName.trim()
    if (editingId === null || name === "") {
      return
    }
    setEditingId(null)
    await updateTeamName(editingId, name)
  }

  const onClickDelete = async (teamId: string, name: string) => {
    if (!window.confirm(`「${name}」を削除しますか？この班を選んでいた人は「班未設定」になります。`)) {
      return
    }
    await deleteTeam(teamId)
  }

  return (
    <Dialog.Root
      open={isOpenDialog}
      onOpenChange={setIsOpenDialog}
    >
      <Dialog.Trigger>
        <button className={styles.openButton}>班の選択肢を編集</button>
      </Dialog.Trigger>
      <Dialog.Content title="班の選択肢">
        {teams.length === 0 && <p className={styles.supportingText}>まだ班がありません</p>}
        {teams.map((team) => (
          <React.Fragment key={team.id}>
            <div className={styles.row}>
              {editingId === team.id ? (
                <>
                  <input
                    className={styles.input}
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                  />
                  <button
                    className={styles.smallButton}
                    onClick={onClickSaveEdit}
                    disabled={editingName.trim() === ""}
                  >
                    保存
                  </button>
                  <button
                    className={styles.smallButtonSub}
                    onClick={() => setEditingId(null)}
                  >
                    取消
                  </button>
                </>
              ) : (
                <>
                  <span className={styles.teamName}>{team.name}</span>
                  <button
                    className={styles.smallButtonSub}
                    onClick={() => {
                      setEditingId(team.id)
                      setEditingName(team.name)
                    }}
                  >
                    編集
                  </button>
                  <button
                    className={styles.smallButtonSub}
                    onClick={() => onClickDelete(team.id, team.name)}
                  >
                    削除
                  </button>
                </>
              )}
            </div>
          </React.Fragment>
        ))}
        <Spacer size={20} />
        <div className={styles.row}>
          <input
            className={styles.input}
            value={newName}
            placeholder="班の名前（例: ○○さんの班）"
            onChange={(e) => setNewName(e.target.value)}
          />
          <button
            className={styles.smallButton}
            onClick={onClickAdd}
            disabled={newName.trim() === ""}
          >
            追加
          </button>
        </div>
        <Dialog.Close />
      </Dialog.Content>
    </Dialog.Root>
  )
}
