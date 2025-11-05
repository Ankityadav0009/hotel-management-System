
  # Hotel Management System

  This is a code bundle for Hotel Management System. The original project is available at https://www.figma.com/design/B71eUAqvzeCVLk2hPM0ZHK/Hotel-Management-System.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Backend (Node.js 22 + MongoDB)

  A backend API is provided in the new `backend/` folder using Node.js v22, Express, and Mongoose.

  1) Copy `backend/env.example` to `backend/.env` and set values:

     - `PORT=4000`
     - `MONGODB_URI=mongodb://localhost:27017/hotel_management`

  2) Install backend deps and run:

  ```bash
  cd backend
  npm i
  npm run dev
  # optional: seed sample data
  npm run seed
  ```

  The API will be available at `http://localhost:4000`.

  3) Frontend API URL

  The frontend reads `VITE_API_URL`. Copy `env.frontend.example` to `.env` (project root) and adjust if needed:

  ```
  VITE_API_URL=http://localhost:4000
  ```

  Then run the frontend from the project root:

  ```bash
  npm i
  npm run dev
  ```

  ## API Endpoints

  - `GET /api/health`
  - Hotels
    - `GET /api/hotels`
    - `POST /api/hotels` { name, code, city?, address? }
    - `PUT /api/hotels/:id`
    - `DELETE /api/hotels/:id`
  - Rooms
    - `GET /api/rooms`
    - `POST /api/rooms` { roomNumber, roomType, floor?, status?, hotel }
    - `PUT /api/rooms/:id`
    - `DELETE /api/rooms/:id`
  - Bookings
    - `GET /api/bookings`
    - `POST /api/bookings` { room, guestName, checkIn, checkOut, guests?, totalPrice?, status?, bookingType?, hotel }
    - `PUT /api/bookings/:id`
    - `DELETE /api/bookings/:id`

  ## Data Model (MongoDB Collections)

  - Hotels (`hotels`)
    - name: string (required)
    - code: string (required, unique)
    - city: string
    - address: string
    - timestamps
  - RoomTypes (`roomtypes`)
    - name: string (required)
    - description: string
    - basePrice: number (required)
    - capacity: number (required)
    - amenities: string[]
    - timestamps
  - Rooms (`rooms`)
    - roomNumber: string (required)
    - roomType: ObjectId -> RoomTypes (required)
    - floor: number
    - status: enum('available','occupied','maintenance')
    - hotel: ObjectId -> Hotels (required)
    - unique index: (hotel, roomNumber)
    - timestamps
  - Bookings (`bookings`)
    - room: ObjectId -> Rooms (required)
    - guestName: string (required)
    - guestEmail: string
    - guestPhone: string
    - checkIn: Date (required)
    - checkOut: Date (required)
    - guests: number
    - totalPrice: number
    - status: enum('confirmed','checked-in','checked-out','cancelled')
    - bookingType: enum('normal','future')
    - hotel: ObjectId -> Hotels (required)
    - index: (room, checkIn, checkOut)
    - timestamps

  Frontend currently integrates Hotels list and creation with the API; other UI sections remain client-side and can be wired similarly.
  