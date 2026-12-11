<script setup lang="ts">
import type { Session } from '~/composables/useConferenceData'

const props = defineProps<{ session: Session; selected?: boolean }>()

const emit = defineEmits<{ toggle: [sessionId: string] }>()

const { getTrack, getRoom, getSessionSpeakers } = useConferenceData()

const trackName = computed(() => getTrack(props.session.trackId)?.name ?? props.session.trackId)
const roomName = computed(() => getRoom(props.session.roomId)?.name ?? props.session.roomId)
const sessionSpeakers = computed(() => getSessionSpeakers(props.session))
const programActionText = computed(() => props.selected
  ? 'Aus meinem Programm entfernen'
  : 'Zu meinem Programm hinzufügen')
</script>

<template>
    <BaseCard class="session-card">
    <h3><NuxtLink class="session-card__title-link" :to="`/sessions/${session.id}`">{{ session.title }}</NuxtLink></h3>
    <p class="session-card__meta">
      {{ session.day }} · {{ session.startTime }}–{{ session.endTime }} Uhr · {{ roomName }}
    </p>

    <p class="session-card__speakers">
      <NuxtLink v-for="(speaker, index) in sessionSpeakers" :key="speaker.id" :to="`/speakers/${speaker.id}`">
        {{ speaker.name }}<span v-if="index < sessionSpeakers.length - 1">, </span>
      </NuxtLink>
    </p>
    <p class="session-card__abstract">{{ session.abstract }}</p>

    <div class="session-card__footer">
      <div class="session-card__badges">
        <span class="session-card__track">{{ trackName }}</span>
        <span class="session-card__tag">{{ session.format }}</span>
        <span class="session-card__tag">{{ session.level }}</span>
      </div>
      <BaseButton
        class="session-card__button"
        :aria-label="`${programActionText}: ${session.title}`"
        @click="emit('toggle', session.id)"
      >
        {{ programActionText }}
      </BaseButton>
    </div>

  </BaseCard>
</template>

<style scoped>
.session-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.session-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-bottom: var(--space-1);
}

.session-card__track {
  display: inline-block;
  padding: var(--space-2) var(--space-3);
  border-radius: 999px;
  background-color: var(--color-surface-accent);
  color: var(--color-text-primary);
  font-size: var(--text-small);
  font-weight: 600;
}

.session-card__tag {
  display: inline-block;
  padding: var(--space-2) var(--space-3);
  border-radius: 999px;
  border: 1px solid var(--color-border-strong);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}

.session-card__meta {
  margin-bottom: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}

.session-card__speakers {
  margin-bottom: 0;
  font-weight: 600;
  font-size: var(--text-small);
}

.session-card__abstract {
  margin-bottom: 0;
}

.session-card__title-link {
  color: inherit;
  text-decoration: none;
}

.session-card__title-link:hover,
.session-card__title-link:focus-visible {
  text-decoration: underline;
}

.session-card__title-link:focus-visible {
  outline: 2px solid var(--color-border-strong);
  outline-offset: 3px;
}

.session-card__button {
  align-self: flex-start;
  margin-top: var(--space-1);
}

.session-card__footer {
  display: flex;
  justify-content: space-between;
}
</style>
