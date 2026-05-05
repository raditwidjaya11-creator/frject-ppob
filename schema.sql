-- SCHEMA UPDATES FOR PPOB SYSTEM

-- 1. Profit Logs Table
CREATE TABLE IF NOT EXISTS public.profit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES public.transactions(id),
    user_id UUID REFERENCES auth.users(id),
    profit DECIMAL(12, 2) NOT NULL DEFAULT 0,
    product_code TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for profit_logs
ALTER TABLE public.profit_logs ENABLE ROW LEVEL SECURITY;

-- Profit logs only readable by admins
CREATE POLICY "Admins can view profit logs" ON public.profit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.uid = auth.uid() AND profiles.role = 'admin'
        )
    );

-- 2. Update Profiles Schema
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS markup DECIMAL(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'reseller', 'admin'));

-- 3. Update Transactions Schema
ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS processed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS base_price DECIMAL(12, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS markup DECIMAL(12, 2) DEFAULT 0;

-- 4. Enable RLS for Analytics (Allow admins to count all trx)
CREATE POLICY "Admins can select all transactions" ON public.transactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.uid = auth.uid() AND profiles.role = 'admin'
        )
    );

-- 5. RPC create_order (Simplified core logic)
CREATE OR REPLACE FUNCTION create_order(p_product_code TEXT, p_target TEXT, p_payment_type TEXT DEFAULT 'balance')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id UUID;
    v_product RECORD;
    v_user_markup DECIMAL;
    v_total_price DECIMAL;
    v_balance DECIMAL;
    v_order_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Get product
    SELECT * INTO v_product FROM public.products WHERE vendor_code = p_product_code AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product not found or inactive';
    END IF;

    -- Get user markup
    SELECT markup INTO v_user_markup FROM public.profiles WHERE uid = v_user_id;

    -- Calculate total
    v_total_price := v_product.base_price + v_product.admin_markup + COALESCE(v_user_markup, 0);

    -- Check balance ONLY if payment_type is balance
    IF p_payment_type = 'balance' THEN
        SELECT amount INTO v_balance FROM public.balances WHERE user_id = v_user_id;
        IF v_balance < v_total_price THEN
            RAISE EXCEPTION 'Insufficient balance';
        END IF;
        
        -- Deduct balance
        UPDATE public.balances SET amount = amount - v_total_price WHERE user_id = v_user_id;
    END IF;

    -- Create order
    INSERT INTO public.transactions (
        user_id, product_id, product_name, category, target_account, 
        base_price, total_price, markup, status, ref_id, created_at
    ) VALUES (
        v_user_id, p_product_code, v_product.name, v_product.category, p_target,
        v_product.base_price, v_total_price, COALESCE(v_user_markup, 0), 'pending', 
        'ORD-' || encode(gen_random_bytes(8), 'hex'), NOW()
    ) RETURNING id INTO v_order_id;

    RETURN jsonb_build_object('success', true, 'order_id', v_order_id);
END;
$$;
