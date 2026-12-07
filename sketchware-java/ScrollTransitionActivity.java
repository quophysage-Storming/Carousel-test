package com.example.scrolleffects;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.RenderEffect;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.Arrays;
import java.util.List;

public class ScrollTransitionActivity extends AppCompatActivity {

    enum SymbolType {
        MOUNTAIN, COLUMNS, TREE, SUN, MOON_STARS, SNOWFLAKE, WIND, BALLOON, HIKING, CAR
    }

    static class Destination {
        final String name;
        final String country;
        final SymbolType symbol;
        final int startColor;
        final int endColor;

        Destination(String name, String country, SymbolType symbol, String startHex, String endHex) {
            this.name = name;
            this.country = country;
            this.symbol = symbol;
            this.startColor = Color.parseColor(startHex);
            this.endColor = Color.parseColor(endHex);
        }
    }

    private static final List<Destination> DESTINATIONS = Arrays.asList(
            new Destination("Lofoten", "Norway", SymbolType.MOUNTAIN, "#5856D6", "#32ADE6"),
            new Destination("Kyoto", "Japan", SymbolType.COLUMNS, "#FF2D55", "#FF9500"),
            new Destination("Banff", "Canada", SymbolType.TREE, "#34C759", "#30B0C7"),
            new Destination("Santorini", "Greece", SymbolType.SUN, "#007AFF", "#FFFFFF"),
            new Destination("Marrakesh", "Morocco", SymbolType.MOON_STARS, "#FF9500", "#FF3B30"),
            new Destination("Reykjavík", "Iceland", SymbolType.SNOWFLAKE, "#00C7BE", "#5856D6"),
            new Destination("Patagonia", "Chile", SymbolType.WIND, "#30B0C7", "#007AFF"),
            new Destination("Cappadocia", "Türkiye", SymbolType.BALLOON, "#FFCC00", "#FF2D55"),
            new Destination("Queenstown", "New Zealand", SymbolType.HIKING, "#32ADE6", "#34C759"),
            new Destination("Havana", "Cuba", SymbolType.CAR, "#FF3B30", "#FFCC00")
    );

    private boolean isReduceMotion;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        isReduceMotion = checkReduceMotion();

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);
        root.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));
        header.setPadding(dp(16), dp(16), dp(16), dp(12));
        header.setBackgroundColor(Color.parseColor("#EBFFFFFF"));

        TextView title = new TextView(this);
        title.setText("Explore");
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 32);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#09090B"));
        header.addView(title);
        root.addView(header);

        View divider = new View(this);
        divider.setBackgroundColor(Color.parseColor("#0D000000"));
        divider.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, dp(1)
        ));
        root.addView(divider);

        RecyclerView recyclerView = new RecyclerView(this);
        recyclerView.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ));
        recyclerView.setVerticalScrollBarEnabled(false);
        recyclerView.setClipToPadding(false);
        recyclerView.setPadding(dp(16), dp(12), dp(16), dp(24));
        recyclerView.setLayoutManager(new LinearLayoutManager(this, LinearLayoutManager.VERTICAL, false));

        recyclerView.addItemDecoration(new RecyclerView.ItemDecoration() {
            @Override
            public void getItemOffsets(@NonNull android.graphics.Rect outRect, @NonNull View view,
                                       @NonNull RecyclerView parent, @NonNull RecyclerView.State state) {
                if (parent.getChildAdapterPosition(view) > 0) {
                    outRect.top = dp(16);
                }
            }
        });

        recyclerView.setAdapter(new RecyclerView.Adapter<CardViewHolder>() {
            @NonNull
            @Override
            public CardViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
                FrameLayout wrapper = new FrameLayout(parent.getContext());
                wrapper.setLayoutParams(new RecyclerView.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, dp(220)
                ));
                DestinationCardView card = new DestinationCardView(parent.getContext());
                card.setLayoutParams(new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                ));
                wrapper.addView(card);
                return new CardViewHolder(wrapper, card);
            }

            @Override
            public void onBindViewHolder(@NonNull CardViewHolder holder, int position) {
                holder.card.bind(DESTINATIONS.get(position));
            }

            @Override
            public int getItemCount() {
                return DESTINATIONS.size();
            }
        });

        Runnable applyScrollTransition = () -> {
            int height = recyclerView.getHeight();
            if (height <= 0) return;

            for (int i = 0; i < recyclerView.getChildCount(); i++) {
                View wrapper = recyclerView.getChildAt(i);
                RecyclerView.ViewHolder vh = recyclerView.getChildViewHolder(wrapper);
                if (!(vh instanceof CardViewHolder)) continue;
                DestinationCardView card = ((CardViewHolder) vh).card;

                float cardHeight = wrapper.getHeight() > 0 ? wrapper.getHeight() : dp(220);
                float overlapTop = Math.max(wrapper.getTop(), 0f);
                float overlapBottom = Math.min(wrapper.getBottom(), (float) height);
                float visibleHeight = Math.max(0f, overlapBottom - overlapTop);
                float visibleRatio = Math.min(1f, Math.max(0f, visibleHeight / cardHeight));

                float phase = visibleRatio >= 0.88f ? 1f : visibleRatio / 0.88f;
                float alpha = 0.3f + 0.7f * phase;
                float scale = isReduceMotion ? 1f : (0.85f + 0.15f * phase);
                float blur = isReduceMotion ? 0f : (1f - phase) * dpFloat(4);

                card.setAlpha(alpha);
                card.setScaleX(scale);
                card.setScaleY(scale);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    card.setRenderEffect(blur > 0.25f
                            ? RenderEffect.createBlurEffect(blur, blur, Shader.TileMode.CLAMP)
                            : null);
                }
            }
        };

        recyclerView.addOnScrollListener(new RecyclerView.OnScrollListener() {
            @Override
            public void onScrolled(@NonNull RecyclerView rv, int dx, int dy) {
                applyScrollTransition.run();
            }
        });
        recyclerView.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> applyScrollTransition.run());

        root.addView(recyclerView);
        setContentView(root);
        configureEdgeToEdgeAndSystemBars(root, header);
    }

    private void configureEdgeToEdgeAndSystemBars(View root, View header) {
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = window.getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(lp);
        }

        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
        window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }

        applySystemBarVisibility();

        header.setOnApplyWindowInsetsListener((v, insets) -> {
            int topInset = insets.getSystemWindowInsetTop();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && insets.getDisplayCutout() != null) {
                topInset = Math.max(topInset, insets.getDisplayCutout().getSafeInsetTop());
            }
            v.setPadding(dp(16), topInset + dp(12), dp(16), dp(12));
            return insets;
        });
        root.setOnApplyWindowInsetsListener((v, insets) -> insets);
    }

    private void applySystemBarVisibility() {
        Window window = getWindow();
        View decor = window.getDecorView();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                );
                controller.setSystemBarsAppearance(
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS,
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                );
            }
        } else {
            int flags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            }
            decor.setSystemUiVisibility(flags);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applySystemBarVisibility();
        }
    }

    private boolean checkReduceMotion() {
        try {
            return Settings.Global.getFloat(
                    getContentResolver(), Settings.Global.ANIMATOR_DURATION_SCALE, 1.0f
            ) == 0f;
        } catch (Exception e) {
            return false;
        }
    }

    static class CardViewHolder extends RecyclerView.ViewHolder {
        final DestinationCardView card;

        CardViewHolder(@NonNull View itemView, DestinationCardView card) {
            super(itemView);
            this.card = card;
        }
    }

    static class DestinationCardView extends FrameLayout {
        private final SymbolCanvasView symbolView;
        private final TextView nameText;
        private final TextView countryText;

        DestinationCardView(Context context) {
            super(context);
            float d = context.getResources().getDisplayMetrics().density;

            symbolView = new SymbolCanvasView(context);
            LayoutParams symParams = new LayoutParams((int) (90 * d), (int) (90 * d));
            symParams.gravity = Gravity.TOP | Gravity.END;
            symParams.topMargin = (int) (24 * d);
            symParams.rightMargin = (int) (24 * d);
            addView(symbolView, symParams);

            LinearLayout textStack = new LinearLayout(context);
            textStack.setOrientation(LinearLayout.VERTICAL);
            int p20 = (int) (20 * d);
            textStack.setPadding(p20, p20, p20, p20);
            LayoutParams textParams = new LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
            );
            textParams.gravity = Gravity.BOTTOM | Gravity.START;

            nameText = new TextView(context);
            nameText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 28);
            nameText.setTypeface(Typeface.DEFAULT_BOLD);
            nameText.setTextColor(Color.WHITE);
            nameText.setShadowLayer(2f * d, 0f, 1f * d, Color.parseColor("#22000000"));
            textStack.addView(nameText);

            countryText = new TextView(context);
            countryText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17);
            countryText.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
            countryText.setTextColor(Color.argb(217, 255, 255, 255));
            countryText.setShadowLayer(2f * d, 0f, 1f * d, Color.parseColor("#22000000"));
            LinearLayout.LayoutParams cParams = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
            );
            cParams.topMargin = (int) (4 * d);
            textStack.addView(countryText, cParams);

            addView(textStack, textParams);
        }

        void bind(Destination destination) {
            float d = getResources().getDisplayMetrics().density;
            GradientDrawable bg = new GradientDrawable(
                    GradientDrawable.Orientation.TL_BR,
                    new int[]{destination.startColor, destination.endColor}
            );
            bg.setCornerRadius(28f * d);
            setBackground(bg);

            symbolView.setSymbolType(destination.symbol);
            nameText.setText(destination.name);
            countryText.setText(destination.country);
            setContentDescription(destination.name + ", " + destination.country);
        }
    }

    static class SymbolCanvasView extends View {
        private SymbolType symbolType = SymbolType.MOUNTAIN;
        private final Paint fillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint strokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);

        SymbolCanvasView(Context context) {
            super(context);
            int white35 = Color.argb(89, 255, 255, 255);
            fillPaint.setColor(white35);
            fillPaint.setStyle(Paint.Style.FILL);
            strokePaint.setColor(white35);
            strokePaint.setStyle(Paint.Style.STROKE);
            strokePaint.setStrokeCap(Paint.Cap.ROUND);
            strokePaint.setStrokeJoin(Paint.Join.ROUND);
        }

        void setSymbolType(SymbolType type) {
            this.symbolType = type;
            invalidate();
        }

        @Override
        protected void onDraw(Canvas canvas) {
            float s = Math.min(getWidth(), getHeight());
            strokePaint.setStrokeWidth(s * 0.075f);
            Path p = new Path();

            switch (symbolType) {
                case MOUNTAIN:
                    p.moveTo(s * 0.08f, s * 0.80f);
                    p.lineTo(s * 0.38f, s * 0.24f);
                    p.lineTo(s * 0.58f, s * 0.62f);
                    p.lineTo(s * 0.72f, s * 0.38f);
                    p.lineTo(s * 0.92f, s * 0.80f);
                    p.close();
                    canvas.drawPath(p, fillPaint);
                    break;
                case COLUMNS:
                    canvas.drawRect(s * 0.14f, s * 0.78f, s * 0.86f, s * 0.88f, fillPaint);
                    canvas.drawRect(s * 0.18f, s * 0.34f, s * 0.82f, s * 0.42f, fillPaint);
                    p.moveTo(s * 0.12f, s * 0.34f);
                    p.lineTo(s * 0.50f, s * 0.14f);
                    p.lineTo(s * 0.88f, s * 0.34f);
                    p.close();
                    canvas.drawPath(p, fillPaint);
                    for (float x : new float[]{0.24f, 0.45f, 0.68f}) {
                        canvas.drawRect(s * x, s * 0.44f, s * (x + 0.08f), s * 0.76f, fillPaint);
                    }
                    break;
                case TREE:
                    p.moveTo(s * 0.50f, s * 0.12f);
                    p.lineTo(s * 0.22f, s * 0.52f);
                    p.lineTo(s * 0.36f, s * 0.52f);
                    p.lineTo(s * 0.18f, s * 0.74f);
                    p.lineTo(s * 0.82f, s * 0.74f);
                    p.lineTo(s * 0.64f, s * 0.52f);
                    p.lineTo(s * 0.78f, s * 0.52f);
                    p.close();
                    canvas.drawPath(p, fillPaint);
                    canvas.drawRect(s * 0.44f, s * 0.74f, s * 0.56f, s * 0.90f, fillPaint);
                    break;
                case SUN:
                    canvas.drawCircle(s * 0.50f, s * 0.50f, s * 0.22f, fillPaint);
                    for (int i = 0; i < 8; i++) {
                        double a = Math.toRadians(i * 45);
                        canvas.drawLine(
                                (float) (s * 0.50f + Math.cos(a) * s * 0.30f),
                                (float) (s * 0.50f + Math.sin(a) * s * 0.30f),
                                (float) (s * 0.50f + Math.cos(a) * s * 0.42f),
                                (float) (s * 0.50f + Math.sin(a) * s * 0.42f),
                                strokePaint
                        );
                    }
                    break;
                case MOON_STARS:
                    canvas.drawArc(new RectF(s * 0.16f, s * 0.16f, s * 0.82f, s * 0.82f), 40f, 250f, false, strokePaint);
                    canvas.drawCircle(s * 0.72f, s * 0.28f, s * 0.06f, fillPaint);
                    canvas.drawCircle(s * 0.82f, s * 0.46f, s * 0.045f, fillPaint);
                    break;
                case SNOWFLAKE:
                    for (int i = 0; i < 3; i++) {
                        double a = Math.toRadians(i * 60);
                        float dx = (float) Math.cos(a) * s * 0.38f;
                        float dy = (float) Math.sin(a) * s * 0.38f;
                        canvas.drawLine(s * 0.5f - dx, s * 0.5f - dy, s * 0.5f + dx, s * 0.5f + dy, strokePaint);
                    }
                    break;
                case WIND:
                    canvas.drawLine(s * 0.14f, s * 0.36f, s * 0.70f, s * 0.36f, strokePaint);
                    canvas.drawLine(s * 0.14f, s * 0.52f, s * 0.84f, s * 0.52f, strokePaint);
                    canvas.drawLine(s * 0.22f, s * 0.68f, s * 0.64f, s * 0.68f, strokePaint);
                    break;
                case BALLOON:
                    canvas.drawOval(new RectF(s * 0.16f, s * 0.12f, s * 0.62f, s * 0.66f), fillPaint);
                    canvas.drawRect(s * 0.34f, s * 0.72f, s * 0.44f, s * 0.82f, fillPaint);
                    canvas.drawOval(new RectF(s * 0.56f, s * 0.30f, s * 0.86f, s * 0.66f), fillPaint);
                    canvas.drawRect(s * 0.67f, s * 0.70f, s * 0.75f, s * 0.77f, fillPaint);
                    break;
                case HIKING:
                    canvas.drawCircle(s * 0.52f, s * 0.20f, s * 0.09f, fillPaint);
                    canvas.drawLine(s * 0.50f, s * 0.32f, s * 0.46f, s * 0.58f, strokePaint);
                    canvas.drawLine(s * 0.46f, s * 0.58f, s * 0.32f, s * 0.84f, strokePaint);
                    canvas.drawLine(s * 0.46f, s * 0.58f, s * 0.66f, s * 0.84f, strokePaint);
                    canvas.drawLine(s * 0.74f, s * 0.36f, s * 0.78f, s * 0.84f, strokePaint);
                    break;
                case CAR:
                    canvas.drawRoundRect(new RectF(s * 0.14f, s * 0.44f, s * 0.86f, s * 0.70f), s * 0.08f, s * 0.08f, fillPaint);
                    p.moveTo(s * 0.24f, s * 0.44f);
                    p.lineTo(s * 0.34f, s * 0.26f);
                    p.lineTo(s * 0.66f, s * 0.26f);
                    p.lineTo(s * 0.76f, s * 0.44f);
                    p.close();
                    canvas.drawPath(p, fillPaint);
                    canvas.drawCircle(s * 0.28f, s * 0.74f, s * 0.09f, fillPaint);
                    canvas.drawCircle(s * 0.72f, s * 0.74f, s * 0.09f, fillPaint);
                    break;
            }
        }
    }

    private int dp(int value) {
        return Math.round(dpFloat(value));
    }

    private float dpFloat(float value) {
        return value * getResources().getDisplayMetrics().density;
    }
}
