/**
 * Install following packages
 *
 *  check-box:
 *  npx expo install expo-checkbox
 * storage:
 *  npx expo install @react-native-async-storage/async-storage
 * lodash:
 *  2. npm install lodash.debounce
 *  1. npm i --save-dev @types/lodash.debounce
 *
 */

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Checkbox } from "expo-checkbox";
import debounce from "lodash.debounce";
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useEffect, useMemo, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
const icon = require("../assets/images/icon.png");

type TodoType = {
  id: number;
  task: string;
  isDone: boolean;
};

export default function Index() {
  const [todos, setTodos] = useState<TodoType[]>([]);
  const [allTodos, setAllTodos] = useState<TodoType[]>([]);
  const [todo, setTodo] = useState("");
  const [searchItem, setSearchItem] = useState("");

  const addTodo = async () => {
    try {
      if (!todo.trim()) return;

      const newId = todos.length > 0 ? todos[0].id + 1 : 1;

      const newTodo = {
        id: newId,
        task: todo.trim(),
        isDone: false,
      };

      const updatedTodos = [newTodo, ...todos];
      setTodos(updatedTodos);
      setAllTodos(updatedTodos);

      const jsonValue = JSON.stringify(updatedTodos);
      await AsyncStorage.setItem("todo-key", jsonValue);

      setTodo("");
      Keyboard.dismiss();
    } catch (error) {
      Alert.alert("Error", "Failed to add todo");
    }
  };

  const onSearch = (item: string) => {
    setSearchItem(item);

    if (item.trim() === "") {
      setTodos(allTodos); // show all again
    } else {
      const filteredTodos = allTodos.filter((todo) =>
        todo.task.toLowerCase().includes(item.toLowerCase())
      );
      setTodos(filteredTodos);
    }
  };

  const debouncedSearch = useMemo(() => debounce(onSearch, 300), [allTodos]);

  useEffect(() => {
    onSearch(searchItem);
  }, [searchItem]);

  useEffect(() => {
    const getTodos = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("todo-key");
        if (jsonValue != null) {
          const parsed = JSON.parse(jsonValue);

          setTodos(parsed);
          setAllTodos(parsed);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to load todos");
      }
    };
    getTodos();
  }, []);

  const deleteTodo = async (id: number) => {
    try {
      const filteredTodos = todos.filter((todo) => todo.id !== id);
      setTodos(filteredTodos);
      setAllTodos(filteredTodos);
      const jsonValue = JSON.stringify(filteredTodos);
      await AsyncStorage.setItem("todo-key", jsonValue);
    } catch (error) {
      Alert.alert("Error", "Failed to delete todo");
    }
  };

  const handleDone = (id: number) => {
    try {
      const newTodos = todos.map((todo) => {
        if (todo.id === id) {
          return { ...todo, isDone: !todo.isDone };
        }
        return todo;
      });
      const jsonValue = JSON.stringify(newTodos);
      AsyncStorage.setItem("todo-key", jsonValue);
      setTodos(newTodos);
    } catch (error) {
      Alert.alert("Error", "Failed to update todo");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/**header */}
      <Header />
      {/**search */}
      <SearchBar
        searchItem={searchItem}
        setSearchItem={setSearchItem}
        debouncedSearch={debouncedSearch}
      />
      {/**todolist */}
      <TodoList todos={todos} deleteTodo={deleteTodo} handleDone={handleDone} />
      <TodoInput todo={todo} setTodo={setTodo} addTodo={addTodo} />
    </SafeAreaView>
  );
}

const Header = () => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => {}}>
        <Ionicons name="menu" size={24} color="#333" />
      </TouchableOpacity>
      <Image
        source={icon}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          marginLeft: 10,
        }}
      />
    </View>
  );
};

const SearchBar = ({
  searchItem,
  setSearchItem,
  debouncedSearch,
}: {
  searchItem: string;
  setSearchItem: (item: string) => void;
  debouncedSearch: (item: string) => void;
}) => {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={24} color="#333" />
      <TextInput
        placeholder="Search tasks..."
        style={styles.searchInput}
        clearButtonMode="always"
        onChangeText={(item) => {
          setSearchItem(item);
          debouncedSearch(item);
        }}
        value={searchItem}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
};

const TodoList = ({
  todos,
  deleteTodo,
  handleDone,
}: {
  todos: TodoType[];
  deleteTodo: (id: number) => void;
  handleDone: (id: number) => void;
}) => {
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={todos}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <TodoItem item={item} deleteTodo={deleteTodo} handleDone={handleDone} />
      )}
    />
  );
};

const TodoItem = ({
  item,
  deleteTodo,
  handleDone,
}: {
  item: TodoType;
  deleteTodo: (id: number) => void;
  handleDone: (id: number) => void;
}) => {
  return (
    <View style={styles.todoContainer}>
      <View style={styles.todoItem}>
        <Checkbox
          value={item.isDone}
          color={item.isDone ? "#4630EB" : undefined}
          onValueChange={() => handleDone(item.id)}
        />
        <Text style={[styles.itemText, item.isDone && styles.itemTextDone]}>
          {item.task}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => {
          Alert.alert("Deleted", "Are you sure to delete this todo?", [
            { text: "Delete", onPress: () => deleteTodo(item.id) },
            { text: "Cancel", style: "cancel" },
          ]);
        }}
      >
        <Ionicons name="trash" size={24} color="#c00" />
      </TouchableOpacity>
    </View>
  );
};

interface TodoInputProps {
  todo: string;
  setTodo: (todo: string) => void;
  addTodo: () => void;
}

const TodoInput = ({ todo, setTodo, addTodo }: TodoInputProps) => {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
      style={styles.footer}
    >
      <TextInput
        placeholder="Add New ToDo"
        style={styles.todoInput}
        onChangeText={(todo) => setTodo(todo)}
        value={todo}
        autoCorrect={false}
        clearButtonMode="always"
      />
      <TouchableOpacity
        onPress={addTodo}
        style={[todo.trim() === "" ? styles.disableButton : styles.addButton]}
        disabled={todo.trim() === ""}
      >
        {todo.trim() === "" ? (
          <Ionicons name="add" size={34} color="#fff" />
        ) : (
          <Ionicons name="add" size={34} color="#fff" />
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    margin: 10,
    marginLeft: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: "row",

    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    marginBottom: 20,
    gap: 10,
    alignItems: "center",
    marginTop: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  todoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 14,

    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,

    // Android shadow
    elevation: 3,
  },
  todoItem: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  itemText: {
    fontSize: 16,
    color: "#333",
  },
  itemTextDone: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "space-between",
    marginTop: 10,
  },
  todoInput: {
    flex: 1,
    fontSize: 16,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 10,
    color: "#333",
  },
  addButton: {
    backgroundColor: "#4630EB",
    borderRadius: 10,
    padding: 8,
    marginLeft: 20,
  },
  disableButton: {
    backgroundColor: "#aaa",
    borderRadius: 10,
    padding: 8,
    marginLeft: 20,
  },
});
