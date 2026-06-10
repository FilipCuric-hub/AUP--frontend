<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const API_URL = 'http://127.0.0.1:5005'

const router = useRouter()
const loading = ref(false)
const prikaziDialogBrisanje = ref(false)
const borci = ref<any[]>([])
const boracZaBrisanje = ref<any>(null)
const pretraga = ref('')

const headers = [
  { title: 'ID', value: 'id' },
  { title: 'Ime', value: 'ime' },
  { title: 'Prezime', value: 'prezime' },
  { title: 'Kategorija', value: 'tezinska_kategorija' },
  { title: 'Rekord', value: 'rekord' },
  { title: 'Akcije', key: 'actions', sortable: false },
]

async function dohvatiBorce() {
  loading.value = true
  try {
    const response = await fetch(`${API_URL}/borci?q=${encodeURIComponent(pretraga.value)}`)
    borci.value = await response.json()
  } catch (error) {
    console.log(error)
  }
  loading.value = false
}

function idiNaDodavanje() {
  router.push('/borci/dodaj')
}

async function pretraziBorce() {
  await dohvatiBorce()
}

function uredi(borac: any) {
  router.push(`/borci/${borac.id}/uredi`)
}

function otvoriBrisanje(borac: any) {
  boracZaBrisanje.value = borac
  prikaziDialogBrisanje.value = true
}

function zatvoriBrisanje() {
  boracZaBrisanje.value = null
  prikaziDialogBrisanje.value = false
}

async function obrisiBorca() {
  if (!boracZaBrisanje.value) return

  loading.value = true
  try {
    await fetch(`${API_URL}/borci/${boracZaBrisanje.value.id}`, { method: 'DELETE' })
    await dohvatiBorce()
  } catch (error) {
    console.log(error)
  }
  loading.value = false
  zatvoriBrisanje()
}

onMounted(async () => {
  await dohvatiBorce()
})
</script>

<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      Borci
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="idiNaDodavanje">
        Dodaj
      </v-btn>
    </v-card-title>

    <v-card-text>
      <v-text-field
        v-model="pretraga"
        label="Pretraži borce"
        prepend-inner-icon="mdi-magnify"
        clearable
        class="mb-4"
        @update:model-value="pretraziBorce"
      />
      <v-data-table :headers="headers" :items="borci" :loading="loading">

<template #item.actions="{ item }">
  <v-tooltip text="Uredi">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        icon="mdi-pencil"
        size="small"
        variant="text"
        @click="uredi(item.raw ?? item)"
      />
    </template>
  </v-tooltip>

  <v-tooltip text="Obriši">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        icon="mdi-delete"
        size="small"
        variant="text"
        @click="otvoriBrisanje(item.raw ?? item)"
      />
    </template>
  </v-tooltip>
</template>
      </v-data-table>
    </v-card-text>
  </v-card>

  <v-dialog v-model="prikaziDialogBrisanje" max-width="500">
    <v-card>
      <v-card-title>Potvrda brisanja</v-card-title>
      <v-card-text>Jeste li sigurni da želite obrisati borca?</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="zatvoriBrisanje">Odustani</v-btn>
        <v-btn color="red" :loading="loading" @click="obrisiBorca">Obriši</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>