import { useState } from 'react';
import { createHotel } from "../services/hotelApi";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

export type Hotel = {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
};

type Props = {
  hotels: Hotel[];
  setHotels: (updater: (prev: Hotel[]) => Hotel[]) => void;
};

export function HotelManagement({ hotels, setHotels }: Props) {
  const [form, setForm] = useState<Omit<Hotel, 'id'>>({ name: '', code: '', city: '', address: '' });

  const addHotel = async () => {
    if (!form.name || !form.code) return;
    const created = await createHotel(form);
    const newHotel: Hotel = { id: created._id || created.id, name: created.name, code: created.code, city: created.city || '', address: created.address || '' };
    setHotels(prev => [newHotel, ...prev]);
    setForm({ name: '', code: '', city: '', address: '' });
  };

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-slate-900">Hotel Management</h2>
        <p className="text-slate-600">Add and view hotels</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Hotel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <Input placeholder="Hotel name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input placeholder="Code" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} />
            <Input placeholder="City" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
            <Input placeholder="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            <Button onClick={addHotel} className="w-full md:w-auto">Add</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hotels</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hotels.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-slate-600">No hotels yet</TableCell>
                </TableRow>
              ) : hotels.map(h => (
                <TableRow key={h.id}>
                  <TableCell>{h.name}</TableCell>
                  <TableCell>{h.code}</TableCell>
                  <TableCell>{h.city}</TableCell>
                  <TableCell>{h.address}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}


