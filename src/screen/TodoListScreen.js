import React, { useMemo, useState, useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
} from "react-native";
import { useTasks } from "../store/tasksContext";
import {
  GestureHandlerRootView,
  Swipeable,
} from "react-native-gesture-handler";
import TodoFormScreen from "./TodoFormScreen";

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function TodoListScreen({ navigation }) {
  const { tasks, loading, error, remove } = useTasks();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(2);

  const [confirmId, setConfirmId] = useState(null);
  const [editId, setEditId] = useState(null);

  const filtered = useMemo(() => {
    const now = new Date();
    const q = query.trim().toLowerCase();
    let list = tasks.filter((t) => {
      const matchesQ =
        q === "" ||
        t.title.toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" ? true : t.status === statusFilter;

      let matchesDate = true;
      if (dateFilter !== "all") {
        const due = t.dueAt ? new Date(t.dueAt) : null;
        if (!due) matchesDate = false;
        else if (dateFilter === "overdue")
          matchesDate =
            due < new Date(now.getFullYear(), now.getMonth(), now.getDate());
        else if (dateFilter === "today") matchesDate = isSameDay(due, now);
        else if (dateFilter === "upcoming")
          matchesDate = due > now && !isSameDay(due, now);
      }
      return matchesQ && matchesStatus && matchesDate;
    });

    list.sort(
      (a, b) =>
        (a.dueAt ?? Number.MAX_SAFE_INTEGER) -
        (b.dueAt ?? Number.MAX_SAFE_INTEGER)
    );
    return list;
  }, [tasks, query, statusFilter, dateFilter]);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, dateFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageSafe = Math.min(page, totalPages);
  const data = filtered.slice((pageSafe - 1) * pageSize, pageSafe * pageSize);

  if (loading)
    return (
      <SafeAreaView style={s.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 8 }}>Chargement…</Text>
      </SafeAreaView>
    );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={s.container}>
        <View style={s.recherche}>
          <TextInput
            style={s.input}
            placeholder="Rechercher…"
            value={query}
            onChangeText={setQuery}
          />
        </View>

        <View style={s.row}>
          <Segment
            value={statusFilter}
            setValue={setStatusFilter}
            options={["all", "in_progress", "todo", "done"]}
          />
        </View>
        <View style={[s.row, { marginTop: 6 }]}>
          <Segment
            value={dateFilter}
            setValue={setDateFilter}
            options={["all", "overdue", "today", "upcoming"]}
          />
        </View>

        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          ListEmptyComponent={
            <View style={{ padding: 24 }}>
              <Text style={{ textAlign: "center", color: "#666" }}>
                Aucune tâche.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Swipeable
              renderLeftActions={() => (
                <View style={[s.actionSwipe, { backgroundColor: "#118ab2" }]}>
                  <Text style={s.swipeText}>Modifier</Text>
                </View>
              )}
              renderRightActions={() => (
                <View style={[s.actionSwipe, { backgroundColor: "#ef476f" }]}>
                  <Text style={s.swipeText}>Supprimer</Text>
                </View>
              )}
              onSwipeableLeftOpen={() => setEditId(item.id)}
              onSwipeableRightOpen={() => setConfirmId(item.id)}
            >
              <TaskCard
                task={item}
                onEdit={() => setEditId(item.id)}
                onDelete={() => setConfirmId(item.id)}
              />
            </Swipeable>
          )}
          contentContainerStyle={{ paddingBottom: 24 }}
        />

        <TouchableOpacity
          style={s.addBtn}
          onPress={() => navigation.navigate("TodoForm")}
        >
          <Text style={s.addBtnText}>+ Ajouter une tâche</Text>
        </TouchableOpacity>

        <View style={s.pagination}>
          <TouchableOpacity
            disabled={pageSafe <= 1}
            onPress={() => setPage((p) => Math.max(1, p - 1))}
            style={[s.pageBtn, pageSafe <= 1 && s.pageBtnDisabled]}
          >
            <Text style={s.pageBtnText}>◀ Préc.</Text>
          </TouchableOpacity>
          <Text style={{ fontWeight: "600" }}>
            {pageSafe} / {totalPages}
          </Text>
          <TouchableOpacity
            disabled={pageSafe >= totalPages}
            onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
            style={[s.pageBtn, pageSafe >= totalPages && s.pageBtnDisabled]}
          >
            <Text style={s.pageBtnText}>Suiv. ▶</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <Modal visible={!!confirmId} transparent animationType="fade">
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Supprimer cette tâche ?</Text>
            <View
              style={{
                flexDirection: "row",
                gap: 10,
                marginTop: 14,
                justifyContent: "flex-end",
              }}
            >
              <TouchableOpacity
                onPress={() => setConfirmId(null)}
                style={[s.smallBtn, { backgroundColor: "#ddd" }]}
              >
                <Text>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  remove(confirmId);
                  setConfirmId(null);
                }}
                style={[s.smallBtn, { backgroundColor: "#ef476f" }]}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>
                  Supprimer
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!editId} animationType="slide">
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
          <TodoFormScreen
            route={{ params: { id: editId } }}
            navigation={{
              ...navigation,
              goBack: () => setEditId(null),
            }}
          />
        </SafeAreaView>
      </Modal>
    </GestureHandlerRootView>
  );
}

function Segment({ value, setValue, options }) {
  return (
    <View style={s.segment}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => setValue(opt)}
            style={[s.segmentItem, active && s.segmentItemActive]}
          >
            <Text style={[s.segmentText, active && s.segmentTextActive]}>
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function TaskCard({ task, onEdit, onDelete }) {
  const dueTxt = task.dueAt
    ? new Date(task.dueAt).toISOString().slice(0, 10)
    : "—";
  const label =
    task.status === "todo"
      ? "À faire"
      : task.status === "in_progress"
      ? "En cours"
      : "Terminée";
  return (
    <View style={s.card}>
      <View style={{ flex: 1 }}>
        <Text style={s.cardTitle}>{task.title}</Text>
        {!!task.description && (
          <Text style={s.cardDesc} numberOfLines={2}>
            {task.description}
          </Text>
        )}
        <Text style={s.cardMeta}>
          Échéance : {dueTxt} • Statut : {label}
        </Text>
      </View>
      <View style={s.cardActions}>
        <TouchableOpacity
          onPress={onEdit}
          style={[s.actionBtn, { backgroundColor: "#118ab2" }]}
        >
          <Text style={s.actionTxt}>✎</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onDelete}
          style={[s.actionBtn, { backgroundColor: "#ef476f" }]}
        >
          <Text style={s.actionTxt}>🗑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },

  recherche: { marginTop: 10, marginBottom: 10 },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fafafa",
    marginTop: 6,
  },

  row: { flexDirection: "row", alignItems: "center" },

  addBtn: {
    backgroundColor: "#1e90ff",
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "800" },

  card: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    marginTop: 10,
    backgroundColor: "#fff",
  },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  cardDesc: { color: "#444", marginTop: 4 },
  cardMeta: { color: "#666", marginTop: 6, fontSize: 12 },
  cardActions: { justifyContent: "space-between" },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTxt: { color: "#fff", fontWeight: "800", fontSize: 16 },

  actionSwipe: {
    justifyContent: "center",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 0,
    borderRadius: 12,
    height: "90%",
  },
  swipeText: { color: "#fff", fontWeight: "800" },

  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 10,
  },
  pageBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  pageBtnDisabled: { opacity: 0.5 },
  pageBtnText: { fontWeight: "700" },

  segment: { flexDirection: "row", gap: 6 },
  segmentItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#f1f1f1",
  },
  segmentItemActive: { backgroundColor: "#1e90ff" },
  segmentText: { fontWeight: "700", color: "#333" },
  segmentTextActive: { color: "#fff" },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "800" },
  smallBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
});
