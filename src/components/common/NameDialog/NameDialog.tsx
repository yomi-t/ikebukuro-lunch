"use client"

import { setUserDocData } from "@/model/user/setUserDocData"
import styles from "./style.module.css"
import { useEffect, useState } from "react"
import Dialog from "@/components/ui/Dialog"
import Spacer from "@/components/ui/Spacer"
import * as RadioGroup from "@radix-ui/react-radio-group"
import { MEMBER, MENTOR, Role } from "@/data/User"
import Avatar from "@/components/ui/Avatar"
import { useTeams } from "@/model/team/useTeams"
import { useSetUser, useUserValue } from "@/context/UserContext"

export default function NameDialog() {
  const [name, setName] = useState<string>("")
  const [user, setUser] = [useUserValue(), useSetUser()]
  const isNameNotDetermined = user?.name === undefined || user?.name === ""
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(isNameNotDetermined)
  const teams = useTeams()
  const [team, setTeam] = useState<string>("")
  const [role, setRole] = useState<string>(MEMBER)
  const isTeamValid = teams.some((t) => t.id === team)
  const isTeamOfUserNotDetermined = teams.length > 0 && !teams.some((t) => t.id === user?.team)

  useEffect(() => {
    setName(user?.name ?? "")
    setTeam(user?.team ?? "")
    if (!user?.role) {
      return
    }
    setRole(user?.role)
    setIsDialogOpen(user?.name === undefined || user?.name === "")
  }, [user])

  useEffect(() => {
    // 班が未設定（または削除された）既存ユーザーには入力を促す
    if (user?.name && isTeamOfUserNotDetermined) {
      setIsDialogOpen(true)
    }
  }, [user?.name, isTeamOfUserNotDetermined])

  const isSaveDisabled = name === "" || (teams.length > 0 && !isTeamValid)

  const onChangeName = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
  }

  const onChangeTeam = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setTeam(event.target.value)
  }

  const onClickSave = async () => {
    setIsDialogOpen(false)

    if (!user) {
      return
    }

    const userRole: Role = role === "mentor" ? "mentor" : "member"

    setUser((currentValue) => {
      if (!currentValue?.uid) {
        return currentValue
      } else {
        return {
          uid: currentValue.uid,
          name: name,
          role: userRole,
          team: team
        }
      }
    })

    await setUserDocData({ userId: user.uid, user: { uid: user.uid, name: name, role: userRole, team: team } })
  }

  return (
    <Dialog.Root
      open={isDialogOpen}
      onOpenChange={setIsDialogOpen}
    >
      <Dialog.Trigger>
        <button className={styles.PersonButton}>
          <Avatar
            size={32}
            user={user}
          />
        </button>
      </Dialog.Trigger>
      <Dialog.Content
        title="ニックネームを設定しよう！"
        onClose={(e) => {
          e.preventDefault()
        }}
      >
        <fieldset className={styles.Fieldset}>
          <label
            className={styles.Label}
            htmlFor="name"
          >
            ニックネーム
          </label>
          <input
            className={styles.Input}
            id="name"
            value={name}
            onChange={onChangeName}
          />
        </fieldset>

        <fieldset className={styles.Fieldset}>
          <label
            className={styles.Label}
            htmlFor="team"
          >
            誰の班？
          </label>
          <select
            className={styles.Input}
            id="team"
            value={team}
            onChange={onChangeTeam}
          >
            <option value="">{teams.length === 0 ? "（選択肢がありません）" : "選択してください（必須）"}</option>
            {teams.map((t) => (
              <option
                key={t.id}
                value={t.id}
              >
                {t.name}
              </option>
            ))}
          </select>
        </fieldset>

        <form>
          <label
            className={styles.Label}
            htmlFor="name"
          >
            ロール
          </label>
          <Spacer size={12} />
          <RadioGroup.Root
            className={styles.RadioGroupRoot}
            defaultValue={MEMBER}
            value={role}
            onValueChange={setRole}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <RadioGroup.Item
                className={styles.RadioGroupItem}
                value={MEMBER}
                id="r1"
              >
                <RadioGroup.Indicator className={styles.RadioGroupIndicator} />
              </RadioGroup.Item>
              <label
                className={styles.RadioLabel}
                htmlFor="r1"
              >
                メンバー
              </label>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <RadioGroup.Item
                className={styles.RadioGroupItem}
                value={MENTOR}
                id="r2"
              >
                <RadioGroup.Indicator className={styles.RadioGroupIndicator} />
              </RadioGroup.Item>
              <label
                className={styles.RadioLabel}
                htmlFor="r2"
              >
                メンター（管理者ロール）
              </label>
            </div>
          </RadioGroup.Root>
        </form>

        <div style={{ display: "flex", marginTop: 25, justifyContent: "flex-end" }}>
          <button
            onClick={onClickSave}
            disabled={isSaveDisabled}
            className={isSaveDisabled ? styles.buttonDisabled : styles.button}
          >
            保存
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  )
}
