import React, { useState } from "react"
import styles from "./style.module.css"
import Dialog from "@/components/ui/Dialog"
import Avatar from "@/components/ui/Avatar"
import Spacer from "@/components/ui/Spacer"
import { useTeams } from "@/model/team/useTeams"
import { useUsersList } from "@/model/user/useUsersList"

type Props = {
  title: string
  userIds: string[]
  groupByTeam?: boolean
}

export default function UsersDialog({ title, userIds, groupByTeam = false }: Props) {
  const [isOpenDialog, setIsOpenDialog] = useState<boolean>(false)
  const usersList = useUsersList()
  const teams = useTeams()
  const MAX_USERS_LENGTH = 6
  const NO_TEAM_LABEL = "班未設定"
  const teamGroups = userIds.reduce<Map<string, string[]>>((groups, userId) => {
    const target = usersList.find((user) => user.uid === userId)
    const team = teams.find((t) => t.id === target?.team)?.name?.trim() || NO_TEAM_LABEL
    groups.set(team, [...(groups.get(team) ?? []), userId])
    return groups
  }, new Map())
  const sortedTeamGroups = Array.from(teamGroups.entries()).sort(([a], [b]) => {
    if (a === NO_TEAM_LABEL) return 1
    if (b === NO_TEAM_LABEL) return -1
    return a.localeCompare(b, "ja")
  })
  const topUsers = userIds.length >= MAX_USERS_LENGTH ? userIds.slice(0, MAX_USERS_LENGTH - 1) : userIds

  return (
    <Dialog.Root
      open={isOpenDialog}
      onOpenChange={setIsOpenDialog}
    >
      <Dialog.Trigger>
        <div className={styles.attendantsButton}>
          {topUsers.map((topUserId) => (
            <Avatar
              size={20}
              user={usersList.find((user) => user.uid === topUserId)}
              key={topUserId}
            />
          ))}
          {userIds.length >= MAX_USERS_LENGTH && <span>...</span>}
          <Spacer
            size={8}
            isInline={true}
          />
          <span>{userIds.length}人</span>
        </div>
      </Dialog.Trigger>
      <Dialog.Content title={title}>
        <div>
          <p>{userIds.length}人</p>
          <Spacer size={6} />
          {groupByTeam
            ? sortedTeamGroups.map(([team, ids]) => (
                <React.Fragment key={team}>
                  <Spacer size={16} />
                  <p className={styles.teamHeading}>{`${team}（${ids.length}人）`}</p>
                  {ids.map((attendantId) => (
                    <React.Fragment key={attendantId}>
                      <Spacer size={10} />
                      <div className={styles.personNameRow}>
                        <Avatar
                          size={24}
                          user={usersList.find((user) => user.uid === attendantId)}
                        />
                        <Spacer
                          size={8}
                          isInline={true}
                        />
                        {usersList.find((user) => user.uid === attendantId)?.name ?? ""}
                      </div>
                    </React.Fragment>
                  ))}
                </React.Fragment>
              ))
            : userIds.map((attendantId) => (
                <React.Fragment key={attendantId}>
                  <Spacer size={10} />
                  <div className={styles.personNameRow}>
                    <Avatar
                      size={24}
                      user={usersList.find((user) => user.uid === attendantId)}
                    />
                    <Spacer
                      size={8}
                      isInline={true}
                    />
                    {usersList.find((user) => user.uid === attendantId)?.name ?? ""}
                  </div>
                </React.Fragment>
              ))}
        </div>
        <Dialog.Close />
      </Dialog.Content>
    </Dialog.Root>
  )
}
