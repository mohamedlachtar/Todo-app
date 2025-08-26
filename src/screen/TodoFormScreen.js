import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTasks } from "../store/tasksContext";

const STATUSES = ["todo", "in_progress", "done"];

export default function TodoFormScreen({ route, navigation }) {
  const { id } = route.params || {};
  const { tasks, add, update } = useTasks();

  const current = useMemo(() => tasks.find((t) => t.id === id), [tasks, id]);
  const [title, setTitle] = useState(current?.title || "");
  const [description, setDescription] = useState(current?.description || "");
  const [dueDate, setDueDate] = useState(
    current?.dueAt ? new Date(current.dueAt) : null
  );
  const [showPicker, setShowPicker] = useState(false);
  const [status, setStatus] = useState(current?.status || "todo");
  const [error, setError] = useState("");

  function validate() {
    if (!title.trim()) return "Le titre est obligatoire.";
    if (description && description.length > 500)
      return "La description ne doit pas dépasser 500 caractères.";
    if (dueDate && isNaN(dueDate.getTime()))
      return "La date d'échéance est invalide.";
    if (!STATUSES.includes(status)) return "Statut invalide.";
    return "";
  }

  function submit() {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    const payload = {
      title: title.trim(),
      description: description.trim(),
      dueAt: dueDate ? dueDate.getTime() : undefined,
      status,
    };
    if (current) update({ ...current, ...payload });
    else add(payload);
    navigation.goBack();
  }

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.h1}>
        {current ? "Modifier la tâche" : "Nouvelle tâche"}
      </Text>

      <Text style={s.label}>Titre *</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Titre"
        style={s.input}
      />

      <Text style={s.label}>Description (≤ 500)</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Détails…"
        style={[s.input, { height: 90 }]}
        multiline
        maxLength={500}
      />

      <Text style={s.label}>Échéance</Text>
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={[s.input, { justifyContent: "center" }]}
      >
        <Text>
          {dueDate ? dueDate.toISOString().slice(0, 10) : "Choisir une date"}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, selectedDate) => {
            setShowPicker(false);
            if (selectedDate) setDueDate(selectedDate);
          }}
        />
      )}

      <Text style={s.label}>Statut</Text>
      <View style={s.segment}>
        {STATUSES.map((opt) => {
          const active = status === opt;
          return (
            <TouchableOpacity
              key={opt}
              onPress={() => setStatus(opt)}
              style={[s.segmentItem, active && s.segmentItemActive]}
            >
              <Text style={[s.segmentText, active && s.segmentTextActive]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? <Text style={s.error}>{error}</Text> : null}

      <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[s.btn, { backgroundColor: "#ddd" }]}
        >
          <Text>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={submit}
          style={[s.btn, { backgroundColor: "#1e90ff" }]}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            {current ? "Enregistrer" : "Ajouter"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  h1: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  label: { marginTop: 8, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fafafa",
    marginTop: 6,
  },
  segment: { flexDirection: "row", gap: 6, marginTop: 6 },
  segmentItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#f1f1f1",
  },
  segmentItemActive: { backgroundColor: "#1e90ff" },
  segmentText: { fontWeight: "700", color: "#333" },
  segmentTextActive: { color: "#fff" },
  error: { color: "#c1121f", marginTop: 6 },
  btn: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10 },
});
