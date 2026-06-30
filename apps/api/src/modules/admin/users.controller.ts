import { Request, Response } from 'express';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { supabase } = require('../../database/db');
    if (!supabase) throw new Error("Supabase is required");

    const { data: users, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;

    res.status(200).json({ success: true, users: users || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { supabase } = require('../../database/db');
    if (!supabase) throw new Error("Supabase is required");

    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw error;

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};
