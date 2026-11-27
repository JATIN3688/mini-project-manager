import jwt from "jsonwebtoken";

export function verifyToken(request) {
  try {
    const token = request.cookies.get("token")?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    return decoded.userId;
  } catch (error) {
    console.log("JWT Error:", error.message);
    return null;
  }
}
