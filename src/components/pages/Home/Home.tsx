"use client"

import styles from "./style.module.css"
import NewRestaurantDialog from "@/components/features/NewRestaurantDialog"
import RestaurantCard from "@/components/features/RestaurantCard"
import Spacer from "@/components/ui/Spacer"
import { useRestaurants } from "@/model/restaurant/useRestaurants"
import { useVotingStatus } from "@/model/votingStatus/useVotingStatus"
import React, { useState } from "react"
import { setVotingStatus } from "@/model/votingStatus/setVotingStatus"
import Dialog from "@/components/ui/Dialog"
import { updateRestaurant } from "@/model/restaurant/updateRestaurantDocData"
import { Restaurant } from "@/data/Restaurant"
import UsersDialog from "@/components/features/UsersDialog"
import { useUserValue } from "@/context/UserContext"
import TeamsDialog from "@/components/features/TeamsDialog"
import Button from "@/components/ui/Button"

export default function Home() {
  const user = useUserValue()
  const restaurants = useRestaurants()
  const isVotingEnabled = useVotingStatus()
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false)
  const votedUserIds = Array.from(new Set(restaurants.flatMap((restaurant) => restaurant.attendantsIds)))
  const restaurantsSorted = restaurants
    .filter((restaurant) => !restaurant.isHidden)
    .sort((a, b) => b.pastAttendantsIds.length - a.pastAttendantsIds.length)

  const onClickStart = async () => {
    await setVotingStatus({ votingStatus: { isVotingEnabled: true } })
  }

  const onClickReset = async () => {
    setIsDialogOpen(false)
    await setVotingStatus({ votingStatus: { isVotingEnabled: false } })
    for (let i = 0; i < restaurants.length; i++) {
      const restaurant = restaurants[i]
      const modifiedProperties: Partial<Restaurant> = {
        attendantsIds: [],
        pastAttendantsIds: [...restaurant.attendantsIds, ...restaurant.pastAttendantsIds],
        guidesIds: [],
        votingStatus: "open"
      }
      await updateRestaurant({ docId: restaurant.id, restaurant: modifiedProperties })
    }
  }

  const onClickResetIsHidden = async () => {
    for (let i = 0; i < restaurants.length; i++) {
      const restaurant = restaurants[i]
      const modifiedProperties: Partial<Restaurant> = {
        isHidden: false
      }
      await updateRestaurant({ docId: restaurant.id, restaurant: modifiedProperties })
    }
  }

  return (
    <div>
      <Spacer size={30} />
      <div className={styles.top}>
        <h1>お店一覧</h1>
        <NewRestaurantDialog />
      </div>
      <Spacer size={30} />
      {user?.role === "mentor" && (
        <div className={styles.mentorArea}>
          <p>メンター向けエリア</p>
          <Spacer size={30} />
          {isVotingEnabled ? (
            <Dialog.Root
              open={isDialogOpen}
              onOpenChange={setIsDialogOpen}
            >
              <Dialog.Trigger>
                <button className={styles.resetButton}>投票をリセット</button>
              </Dialog.Trigger>
              <Dialog.Content title="本当にリセットしますか？">
                <p>
                  投票をリセットすると投票はできなくなり、全ての投票の結果が削除されます。お昼ご飯を買い終わった後にリセットしてください。
                </p>
                <div style={{ display: "flex", marginTop: 25, justifyContent: "flex-end" }}>
                  <button
                    onClick={onClickReset}
                    className={styles.button}
                  >
                    リセット
                  </button>
                </div>
              </Dialog.Content>
            </Dialog.Root>
          ) : (
            <button
              onClick={onClickStart}
              className={styles.startButton}
            >
              募集開始
            </button>
          )}

          <Spacer size={20} />
          <button
            className={styles.resetButton}
            onClick={onClickResetIsHidden}
          >
            非表示のお店をすべて再表示
          </button>
          <Spacer size={20} />
          <TeamsDialog />
        </div>
      )}
      <Spacer size={20} />

      {isVotingEnabled && (
        <div className={styles.topInfoArea}>
          <span>投票済み</span>
          <UsersDialog
            title="投票済み（班ごと）"
            userIds={votedUserIds}
            groupByTeam={true}
          />
        </div>
      )}

      <div>
        {restaurantsSorted.map((restaurant) => (
          <React.Fragment key={restaurant.id}>
            <Spacer size={10} />
            <RestaurantCard restaurant={restaurant} />
          </React.Fragment>
        ))}
      </div>
      <Spacer size={40} />
    </div>
  )
}
