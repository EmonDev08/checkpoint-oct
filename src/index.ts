import { Hono } from "hono";
import { reactAPICompatVersion } from "hono/dist/types/jsx/base";
import { cors } from "hono/cors";
const app = new Hono();
import { logger } from "hono/logger";
import { jsx } from "hono/jsx/jsx-runtime";

app.get("/", (c) => {
  return c.text("Hello Hono!");
});
app.use("*", cors());
// app.get("/:name", (c) => {
//   const name = c.req.param("name");

//   return c.text(`Hello ${name}!`);
// });

// app.get("/user/:id", (c) => {
//   const id = c.req.param("id");
//   const userId = "abc123";
//   // return c.json({});
//   if (id === userId) {
//     return c.json({ id: userId, name: "Hieu" });
//   } else {
//     return c.json({ message: "user not found" }, 404);
//   }
// });

// app.get("address/:address", (c) => {
//   const address = c.req.param("address");
//   const isBacNinh = "bacninh";
//   if (address === isBacNinh) {
//     return c.json({
//       address: address,
//       success: true,
//       message: "Địa chỉ ở Bắc Ninh",
//     });
//   } else {
//     return c.json({ message: "không phải Bắc Ninh", success: false });
//   }
// });
app.post("/name", async (c) => {
  const body = await c.req.json();
  const name = body.name;
  const isSuperAdmin = body.isSuperAdmin;
  if (!name) {
    return c.json({ message: "Name is required!" }, 400);
  }
  if (isSuperAdmin) {
    return c.json({ message: "you are super Admin" }, 200);
  }
  if (name === "admin") {
    return c.json({ message: "You are admin " }, 200);
  } else {
    return c.json({ message: "You are not allowed" }, 403);
  }

  return c.text(`hello! ${name}`);
});
app.post("/login", async (c) => {
  const { username, password } = await c.req.json();
  if (!username || !password) {
    return c.json({ message: "Username and password are required !" }, 400);
  }
  if (username === "admin123" && password === "password123") {
    return c.json({ message: "Login successful!" }, 200);
  } else {
    return c.json({ message: "Invalid credentials" }, 401);
  }
});

const users = [
  { id: "1", name: "Alice" },
  { id: "2", name: "Bob" },
  { id: "3", name: "Charlie" },
];
app.post("/submit-test", async (c) => {
  const body = await c.req.json();
  const userId = body.userId;
  const answer = body.answer;
  const existedUser = users.find((user) => user.id === userId);
  if (!existedUser) {
    return c.json({ success: false, message: "user not found" }, 404);
  }

  if (!userId || !answer) {
    return c.json({ success: false, message: "Không có UserID" }, 400);
  }
  // if(userId !== 1 && userId !== 2 && userId !==3){
  //   return c.json({success: false, message: "User Not Found!"},404)
  // }
  if (answer === "okok") {
    return c.json({ success: true, message: "Correct" }, 200);
  } else {
    return c.json({ success: false, message: "Wrong answer" }, 400);
  }
});

///////////// PUT ////////////////

app.put("/updateUser", async (c) => {
  const body = await c.req.json();
  const userId = body.userId;
  const newName = body.newName;

  //xử lí ktra logic hợp lệ
  if (!userId) {
    return c.json({ success: false, message: "userID is required" }, 400);
  }

  if (!newName) {
    return c.json({ success: "false", message: "new name is required" }, 400);
  }
  const existedUser = users.find((user) => user.id === userId);
  if (!existedUser) {
    return c.json({ success: false, message: "User not found" }, 404);
  }
  existedUser.name = newName;
  return c.json({ success: true, message: "user updated" });
});

///// DELETE //////
app.delete("/deleteUser", async (c) => {
  const body = await c.req.json();
  const userId = body.userId;

  if (!userId) {
    return c.json({ success: false, message: "UserId is required" }, 400);
  }
  const existedUser = users.find((user) => user.id === userId);
  if (!existedUser) {
    return c.json({ success: false, message: "User not found" }, 404);
  } else {
    return c.json({ success: true });
  }
});
type Questionnaires = {
  question: string;
  options: string[];
  answer: string;
};
const Questionnaires: Questionnaires[] = [
  {
    question: "Thủ đô của Việt Nam là gì?",
    options: ["Hà Nội", "TP Hồ Chí Minh", "Đà Nẵng", "Hải Phòng"],
    answer: "Hà Nội",
  },
  {
    question: "Màu sắc của lá cờ Việt Nam là gì?",
    options: ["Đỏ và Vàng", "Xanh và Trắng", "Đen và Trắng", "Xanh và Vàng"],
    answer: "Đỏ và Vàng",
  },
  {
    question: "Ai là người sáng lập ra Facebook?",
    options: ["Mark Zuckerberg", "Bill Gates", "Steve Jobs", "Elon Musk"],
    answer: "Mark Zuckerberg",
  },
];
app.post("/getQuestionnaires", async (c) => {
  return c.json({ Questionnaires });
});
app.post("/submit-quiz", async (c) => {
  const body = await c.req.json<{ answers: string[] }>();
  const { answers } = body;

  // Kiểm tra hợp lệ
  if (!Array.isArray(answers)) {
    return c.json(
      { success: false, message: "Trường 'answers' phải là mảng" },
      400
    );
  }

  let score = 0;
  for (let i = 0; i < Questionnaires.length; i++) {
    if (answers[i] === Questionnaires[i].answer) {
      score++;
    }
  }

  return c.json({
    success: true,
    score,
    totalQuestions: Questionnaires.length,
  });
});

app.use("*", cors());

app.post("/testAuth", async (c) => {
  const authHeader = c.req.header("x-api-key");
  const validApiKey = "mykey";

  if (authHeader !== validApiKey) {
    return c.json({ message: "Unauthorized" }, 401);
  }
  return c.json({ message: "Authorized access" }, 200);
});

app.use(logger());
app.use("*", cors());

app.post("/user/login", async (c) => {
  const apiKey = c.req.header("x-api-key");
  if (!apiKey || apiKey !== "mykey") {
    return c.json({ message: "Unauthorized" }, 401);
  }
  const { username, password } = await c.req.json();
  console.log(username, password);
  if (username === "admin" && password === "password") {
    return c.json({ success: true, message: "Login successful" }, 200);
  }
});

let books = [
  {
    id: "b1",
    title: "Clean Code",
    author: "Robert C. Martin",
    price: 150000,
    pages: 464,
  },
  {
    id: "b2",
    title: "You Don't Know JS Yet",
    author: "Kyle Simpson",
    pages: 350,
  },
  {
    id: "b3",
    title: "Refactoring",
    author: "Martin Fowler",
    price: 200000,
    pages: 448,
  },
];

app.get("/books", (c) => {
  return c.json(books);
});

app.get("/books/:id", (c) => {
  const { id } = c.req.param();
  const book = books.find((b) => b.id === id);
  if (!book) return c.json({ error: "Book not found" }, 404);
  return c.json(book);
});

app.post("/books", async (c) => {
  const body = await c.req.json();
  const newBook = { id: "b" + (books.length + 1), ...body };
  books.push(newBook);
  return c.json(newBook, 201);
});

app.put("/books/:id", async (c) => {
  const { id } = c.req.param();
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return c.json({ error: "Book not found" }, 404);
  const body = await c.req.json();
  books[index] = { id, ...body };
  return c.json(books[index]);
});

app.delete("/books/:id", (c) => {
  const { id } = c.req.param();
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return c.json({ error: "Book not found" }, 404);
  books.splice(index, 1);
  return c.body(null, 204);
});

/////////////////////////////

type Item = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  price: number;
};
app.use("*", cors());

let items: Item[] = [
  { id: "1", name: "Laptop", sku: "LT001", stock: 5, price: 15000000 },
  { id: "2", name: "RAM", sku: "RM002", stock: 20, price: 2500000 },
];
app.get("/api/items", (c) => c.json(items));

app.get("/api/items/:id", (c) => {
  const item = items.find((i) => i.id === c.req.param("id"));
  if (!item) return c.text("Not found", 404);
  return c.json(item);
});

app.post("/api/items", async (c) => {
  const body = await c.req.json();
  const newItem: Item = {
    ...body,
    stock: Number(body.stock),
    price: Number(body.price),
  };
  items.push(newItem);
  return c.json(newItem, 201);
});

app.delete("/api/items/:id", (c) => {
  const id = c.req.param("id");
  items = items.filter((i) => i.id !== id);
  return c.body(null, 204);
});

export default app;
