<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const API_URL = 'http://127.0.0.1:5005'

const router = useRouter()
const loading = ref(false)
const prikaziDialogBrisanje = ref(false)
const eventi = ref<any[]>([])
const eventZaBrisanje = ref<any>(null)
const pretraga = ref('')

const headers = [
  { title: 'ID', value: 'id' },
  { title: 'Naziv', value: 'naziv' },
  { title: 'Datum', value: 'datum' },
  { title: 'Lokacija', value: 'lokacija' },
  { title: 'Kapacitet', value: 'kapacitet' },
  { title: 'Akcije', key: 'actions', sortable: false },
]

async function dohvatiEvente() {
  loading.value = true
  try {
    const response = await fetch(`${API_URL}/eventi?q=${encodeURIComponent(pretraga.value)}`)
    const data = await response.json()
    eventi.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.log(error)
  }
  loading.value = false
}

function idiNaDodavanje() {
  router.push('/eventi/dodaj')
}

async function pretraziEvente() {
  await dohvatiEvente()
}

function uredi(event: any) {
  router.push(`/eventi/${event.id}/uredi`)
}

function otvoriBrisanje(event: any) {
  eventZaBrisanje.value = event
  prikaziDialogBrisanje.value = true
}

function zatvoriBrisanje() {
  eventZaBrisanje.value = null
  prikaziDialogBrisanje.value = false
}

async function obrisiEvent() {
  if (!eventZaBrisanje.value) return

  loading.value = true
  try {
    await fetch(`${API_URL}/eventi/${eventZaBrisanje.value.id}`, { method: 'DELETE' })
    await dohvatiEvente()
  } catch (error) {
    console.log(error)
  }
  loading.value = false
  zatvoriBrisanje()
}

onMounted(async () => {
  await dohvatiEvente()
})
</script>

<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      Eventi
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="idiNaDodavanje">
        Dodaj
      </v-btn>
    </v-card-title>

    <v-card-text>
      <v-text-field
        v-model="pretraga"
        label="Pretraži evente"
        prepend-inner-icon="mdi-magnify"
        clearable
        class="mb-4"
        @update:model-value="pretraziEvente"
      />

      <v-data-table :headers="headers" :items="eventi" item-value="id" :loading="loading">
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
      <v-card-text>Jeste li sigurni da želite obrisati event?</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="zatvoriBrisanje">Odustani</v-btn>
        <v-btn color="red" :loading="loading" @click="obrisiEvent">Obriši</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>