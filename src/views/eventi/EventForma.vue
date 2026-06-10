<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const API_URL = 'http://127.0.0.1:5005'

const route = useRoute()
const router = useRouter()
const loading = ref(false)

const event = reactive<any>({
  naziv: '',
  datum: '',
  lokacija: '',
  kapacitet: '',
})

const borci = ref<any[]>([])
const borbeZaEvent = ref<any[]>([])
const novaBorba = reactive<any>({
  borac1_id: '',
  borac2_id: '',
  kategorija: '',
  runde: '',
})

const kategorije = [
  { title: 'Fly', value: 'fly' },
  { title: 'Bantam', value: 'bantam' },
  { title: 'Feather', value: 'feather' },
  { title: 'Laka', value: 'laka' },
  { title: 'Welter', value: 'welter' },
  { title: 'Srednja', value: 'srednja' },
  { title: 'Poluteška', value: 'poluteska' },
  { title: 'Teška', value: 'teska' },
]

const jeUredivanje = computed(() => !!route.params.id)
const naslov = computed(() => (jeUredivanje.value ? 'Uredi event' : 'Dodaj event'))
const tekstGumba = computed(() => (jeUredivanje.value ? 'Spremi promjene' : 'Spremi event'))

async function dohvatiEvent() {
  if (!route.params.id) return

  loading.value = true
  try {
    const response = await fetch(`${API_URL}/eventi/${route.params.id}`)
    const data = await response.json()
    Object.assign(event, data)
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

async function dohvatiBorceDropdown() {
  try {
    const res = await fetch(`${API_URL}/borci-dropdown`)
    borci.value = await res.json()
  } catch (e) {
    console.log(e)
  }
}

async function dohvatiBorbeZaEvent() {
  if (!route.params.id) return
  try {
    const res = await fetch(`${API_URL}/borbe`)
    const sveBorbe = await res.json()

    borbeZaEvent.value = (Array.isArray(sveBorbe) ? sveBorbe : [])
      .filter((b: any) => Number(b.event_id) === Number(route.params.id))
      .map((b: any) => ({
        ...b,
        runde: b.runde ?? b.redoslijed ?? null,
      }))
  } catch (e) {
    console.log(e)
  }
}

function pripremiPodatke() {
  return {
    naziv: event.naziv,
    datum: event.datum,
    lokacija: event.lokacija,
    kapacitet: event.kapacitet === '' ? null : Number(event.kapacitet),
  }
}

async function spremiEvent() {
  loading.value = true

  const url = jeUredivanje.value
    ? `${API_URL}/eventi/${route.params.id}`
    : `${API_URL}/eventi`

  const method = jeUredivanje.value ? 'PUT' : 'POST'

  try {
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pripremiPodatke()),
    })

    router.push('/eventi')
  } catch (err) {
    console.log(err)
  } finally {
    loading.value = false
  }
}

async function dodajBorbuNaEvent() {
  if (!route.params.id) return

  if (!novaBorba.borac1_id || !novaBorba.borac2_id) {
    return
  }

  if (novaBorba.borac1_id === novaBorba.borac2_id) {
    return
  }

  const r = Number(novaBorba.runde)
  if (!Number.isInteger(r) || r < 1 || r > 5) {
    return
  }

  try {
    await fetch(`${API_URL}/borbe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: Number(route.params.id),
        borac1_id: Number(novaBorba.borac1_id),
        borac2_id: Number(novaBorba.borac2_id),
        kategorija: novaBorba.kategorija,
        runde: r,
        redoslijed: r, // fallback za stari backend
      }),
    })

    novaBorba.borac1_id = ''
    novaBorba.borac2_id = ''
    novaBorba.kategorija = ''
    novaBorba.runde = ''

    await dohvatiBorbeZaEvent()
  } catch (e) {
    console.log(e)
  }
}

async function obrisiBorbu(id: number) {
  try {
    await fetch(`${API_URL}/borbe/${id}`, { method: 'DELETE' })
    await dohvatiBorbeZaEvent()
  } catch (e) {
    console.log(e)
  }
}

function odustani() {
  router.push('/eventi')
}

onMounted(async () => {
  await dohvatiBorceDropdown()
  await dohvatiEvent()
  await dohvatiBorbeZaEvent()
})
</script>

<template>
  <v-card max-width="1000">
    <v-card-title>{{ naslov }}</v-card-title>

    <v-card-text>
      <v-row>
        <v-col cols="12" md="6">
          <v-text-field v-model="event.naziv" label="Naziv eventa" />
        </v-col>
        <v-col cols="12" md="6">
          <v-text-field v-model="event.datum" label="Datum (DD.MM.GG)" placeholder="15.06.26" />
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12" md="8">
          <v-text-field v-model="event.lokacija" label="Lokacija" />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field v-model="event.kapacitet" label="Kapacitet" type="text" inputmode="numeric" />
        </v-col>
      </v-row>

      <v-divider class="my-6" />

      <div v-if="jeUredivanje">
        <h3 class="mb-4">Borbe na eventu</h3>

        <v-row>
          <v-col cols="12" md="3">
            <v-select v-model="novaBorba.borac1_id" :items="borci" label="Borac 1" />
          </v-col>

          <v-col cols="12" md="3">
            <v-select v-model="novaBorba.borac2_id" :items="borci" label="Borac 2" />
          </v-col>

          <v-col cols="12" md="3">
            <v-select
              v-model="novaBorba.kategorija"
              :items="kategorije"
              label="Kategorija"
              placeholder="Odaberi kategoriju"
            />
          </v-col>

          <v-col cols="12" md="3">
            <v-text-field
              v-model.number="novaBorba.runde"
              label="Runde"
              type="number"
              min="1"
              max="5"
              step="1"
              :rules="[
                v => !!v || 'Runde su obavezne',
                v => Number.isInteger(Number(v)) || 'Mora biti cijeli broj',
                v => Number(v) >= 1 || 'Minimum je 1',
                v => Number(v) <= 5 || 'Maksimum je 5'
              ]"
            />
          </v-col>
        </v-row>

        <v-btn color="primary" class="mb-4" @click="dodajBorbuNaEvent">
          Dodaj borbu
        </v-btn>

        <v-table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Borac 1</th>
              <th>Borac 2</th>
              <th>Kategorija</th>
              <th>Runde</th>
              <th>Akcija</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="borba in borbeZaEvent" :key="borba.id">
              <td>{{ borba.id }}</td>
              <td>{{ borba.borac1_ime }}</td>
              <td>{{ borba.borac2_ime }}</td>
              <td>{{ borba.kategorija }}</td>
              <td>{{ borba.runde }}</td>
              <td>
                <v-btn icon="mdi-delete" size="small" variant="text" @click="obrisiBorbu(borba.id)" />
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <div v-else class="text-medium-emphasis">
        Prvo spremi event, pa onda u "Uredi event" možeš dodavati borbe.
      </div>
    </v-card-text>

    <v-card-actions>
      <v-spacer />
      <v-btn variant="text" @click="odustani">Odustani</v-btn>
      <v-btn color="primary" :loading="loading" @click="spremiEvent">
        {{ tekstGumba }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>