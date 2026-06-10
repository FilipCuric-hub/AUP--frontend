<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const API_URL = 'http://127.0.0.1:5005'

const route = useRoute()
const router = useRouter()
const loading = ref(false)

const borac = reactive<any>({
  ime: '',
  prezime: '',
  tezinska_kategorija: '',
  rekord: '',
})

const kategorije = [
  { title: 'Fly Kategorija (-51kg)', value: 'Fly' },
  { title: 'Bantam Kategorija (-60kg)', value: 'Bantam' },
  { title: 'Perolaka Kategorija (-66kg)', value: 'Feather' },
  { title: 'Laka Kategroija (-70kg)', value: 'Light' },
  { title: 'Velter Kategroija (-77kg)', value: 'Welter' },
  { title: 'Srednja Kategorija (-84kg)', value: 'Middle' },
  { title: 'Poluteška Kategorija (-91kg)', value: 'LightHeavy' },
  { title: 'Teška Kategorija (91kg-120kg)', value: 'Heavy' },
]

const jeUredivanje = computed(() => !!route.params.id)
const naslov = computed(() => (jeUredivanje.value ? 'Uredi borca' : 'Dodaj borca'))
const tekstGumba = computed(() => (jeUredivanje.value ? 'Spremi promjene' : 'Spremi borca'))

async function dohvatiBorca() {
  if (!route.params.id) return

  loading.value = true
  try {
    const response = await fetch(`${API_URL}/borci/${route.params.id}`)
    const data = await response.json()
    Object.assign(borac, data)
  } catch (error) {
    console.log(error)
  }
  loading.value = false
}

async function spremiBorca() {
  loading.value = true

  const url = jeUredivanje.value
    ? `${API_URL}/borci/${route.params.id}`
    : `${API_URL}/borci`

  const method = jeUredivanje.value ? 'PUT' : 'POST'

  try {
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(borac),
    })
    router.push('/borci')
  } catch (error) {
    console.log(error)
  }

  loading.value = false
}

function odustani() {
  router.push('/borci')
}

onMounted(async () => {
  await dohvatiBorca()
})
</script>

<template>
  <v-card max-width="700">
    <v-card-title>{{ naslov }}</v-card-title>

    <v-card-text>
      <v-text-field v-model="borac.ime" label="Ime" />
      <v-text-field v-model="borac.prezime" label="Prezime" />

      <v-select
        v-model="borac.tezinska_kategorija"
        :items="kategorije"
        label="Težinska kategorija"
        placeholder="Odaberi kategoriju"
      />

      <v-text-field v-model="borac.rekord" label="Rekord (npr. 10-2)" />
    </v-card-text>

    <v-card-actions>
      <v-spacer />
      <v-btn variant="text" @click="odustani">Odustani</v-btn>
      <v-btn color="primary" :loading="loading" @click="spremiBorca">
        {{ tekstGumba }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>