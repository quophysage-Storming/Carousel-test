package com.example.scrolleffects;

import android.animation.ValueAnimator;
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
import android.view.animation.OvershootInterpolator;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.Switch;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.LinearSmoothScroller;
import androidx.recyclerview.widget.PagerSnapHelper;
import androidx.recyclerview.widget.RecyclerView;

import java.util.Arrays;
import java.util.List;

/**
 * ScrollEffects - Sketchware-ready Android Java port of SwiftUI Decoded Episode 001.
 *
 * Requirements in Sketchware:
 * - Enable AppCompat / AndroidX library in Sketchware Library Manager.
 * - Set your package name above (or keep Sketchware's default package).
 * - Layout can be an empty LinearLayout in activity_main.xml (setContentView is programmatic).
 */
public class MainActivity extends AppCompatActivity {

    enum SymbolType {
        MOUNTAIN,
        COLUMNS,
        TREE,
        SUN,
        MOON_STARS,
        SNOWFLAKE,
        WIND,
        BALLOON,
        HIKING,
        CAR
    }

    static class Destination {
        final String id;
        final String name;
        final String country;
        final SymbolType symbol;
        final int startColor;
        final int endColor;

        Destination(String id, String name, String country, SymbolType symbol, String startHex, String endHex) {
            this.id = id;
            this.name = name;
            this.country = country;
            this.symbol = symbol;
            this.startColor = Color.parseColor(startHex);
            this.endColor = Color.parseColor(endHex);
        }
    }

    private static final List<Destination> DESTINATIONS = Arrays.asList(
            new Destination("lofoten", "Lofoten", "Norway", SymbolType.MOUNTAIN, "#5856D6", "#32ADE6"),
            new Destination("kyoto", "Kyoto", "Japan", SymbolType.COLUMNS, "#FF2D55", "#FF9500"),
            new Destination("banff", "Banff", "Canada", SymbolType.TREE, "#34C759", "#30B0C7"),
            new Destination("santorini", "Santorini", "Greece", SymbolType.SUN, "#007AFF", "#FFFFFF"),
            new Destination("marrakesh", "Marrakesh", "Morocco", SymbolType.MOON_STARS, "#FF9500", "#FF3B30"),
            new Destination("reykjavik", "Reykjavík", "Iceland", SymbolType.SNOWFLAKE, "#00C7BE", "#5856D6"),
            new Destination("patagonia", "Patagonia", "Chile", SymbolType.WIND, "#30B0C7", "#007AFF"),
            new Destination("cappadocia", "Cappadocia", "Türkiye", SymbolType.BALLOON, "#FFCC00", "#FF2D55"),
            new Destination("queenstown", "Queenstown", "New Zealand", SymbolType.HIKING, "#32ADE6", "#34C759"),
            new Destination("havana", "Havana", "Cuba", SymbolType.CAR, "#FF3B30", "#FFCC00")
    );

    private FrameLayout contentContainer;
    private View feedScreen;
    private View carouselScreen;

    private TabButton tabScrollTransition;
    private TabButton tabVisualEffect;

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

        contentContainer = new FrameLayout(this);
        LinearLayout.LayoutParams contentParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        );
        contentContainer.setLayoutParams(contentParams);
        root.addView(contentContainer);

        feedScreen = buildFeedView();
        carouselScreen = buildCarouselView();

        contentContainer.addView(feedScreen);
        contentContainer.addView(carouselScreen);

        root.addView(buildBottomTabBar());
        setContentView(root);

        selectTab(true);
    }

    private boolean checkReduceMotion() {
        try {
            float scale = Settings.Global.getFloat(
                    getContentResolver(),
                    Settings.Global.ANIMATOR_DURATION_SCALE,
                    1.0f
            );
            return scale == 0f;
        } catch (Exception e) {
            return false;
        }
    }

    private void selectTab(boolean showFeed) {
        feedScreen.setVisibility(showFeed ? View.VISIBLE : View.GONE);
        carouselScreen.setVisibility(showFeed ? View.GONE : View.VISIBLE);
        tabScrollTransition.setActive(showFeed);
        tabVisualEffect.setActive(!showFeed);
    }

    // -------------------------------------------------------------------------
    // Tab 1: Explore (scrollTransition)
    // -------------------------------------------------------------------------
    private View buildFeedView() {
        LinearLayout container = new LinearLayout(this);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setBackgroundColor(Color.WHITE);
        container.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // Navigation Header
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setPadding(dp(16), dp(16), dp(16), dp(12));
        header.setBackgroundColor(Color.parseColor("#EBFFFFFF"));

        TextView title = new TextView(this);
        title.setText("Explore");
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 32);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#09090B"));
        header.addView(title);
        container.addView(header);

        View divider = new View(this);
        divider.setBackgroundColor(Color.parseColor("#0D000000"));
        divider.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(1)));
        container.addView(divider);

        // Vertical RecyclerView
        RecyclerView recyclerView = new RecyclerView(this);
        recyclerView.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ));
        recyclerView.setVerticalScrollBarEnabled(false);
        recyclerView.setClipToPadding(false);
        recyclerView.setPadding(dp(16), dp(12), dp(16), dp(24));

        LinearLayoutManager layoutManager = new LinearLayoutManager(this, LinearLayoutManager.VERTICAL, false);
        recyclerView.setLayoutManager(layoutManager);

        recyclerView.addItemDecoration(new RecyclerView.ItemDecoration() {
            @Override
            public void getItemOffsets(@NonNull android.graphics.Rect outRect, @NonNull View view,
                                       @NonNull RecyclerView parent, @NonNull RecyclerView.State state) {
                int pos = parent.getChildAdapterPosition(view);
                if (pos > 0) {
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
                    if (blur > 0.25f) {
                        card.setRenderEffect(RenderEffect.createBlurEffect(blur, blur, Shader.TileMode.CLAMP));
                    } else {
                        card.setRenderEffect(null);
                    }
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

        container.addView(recyclerView);
        return container;
    }

    // -------------------------------------------------------------------------
    // Tab 2: Featured (visualEffect)
    // -------------------------------------------------------------------------
    private View buildCarouselView() {
        LinearLayout container = new LinearLayout(this);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setBackgroundColor(Color.WHITE);
        container.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // Navigation Header + Toolbar Snap Switch
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(16), dp(16), dp(16), dp(12));
        header.setBackgroundColor(Color.parseColor("#EBFFFFFF"));

        TextView title = new TextView(this);
        title.setText("Featured");
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 32);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#09090B"));
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f
        );
        title.setLayoutParams(titleParams);
        header.addView(title);

        TextView snapLabel = new TextView(this);
        snapLabel.setText("Snap");
        snapLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        snapLabel.setTextColor(Color.parseColor("#18181B"));
        snapLabel.setPadding(0, 0, dp(8), 0);
        header.addView(snapLabel);

        Switch snapSwitch = new Switch(this);
        snapSwitch.setChecked(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            android.content.res.ColorStateList trackColors = new android.content.res.ColorStateList(
                    new int[][]{
                            new int[]{android.R.attr.state_checked},
                            new int[]{}
                    },
                    new int[]{
                            Color.parseColor("#34C759"),
                            Color.parseColor("#E9E9EA")
                    }
            );
            snapSwitch.setTrackTintList(trackColors);
            snapSwitch.setThumbTintList(android.content.res.ColorStateList.valueOf(Color.WHITE));
        }
        header.addView(snapSwitch);
        container.addView(header);

        View divider = new View(this);
        divider.setBackgroundColor(Color.parseColor("#0D000000"));
        divider.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(1)));
        container.addView(divider);

        // VStack(spacing: 24) centered vertically
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setGravity(Gravity.CENTER);
        body.setClipChildren(false);
        body.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ));

        RecyclerView carousel = new RecyclerView(this);
        carousel.setHorizontalScrollBarEnabled(false);
        carousel.setClipToPadding(false);
        carousel.setClipChildren(false);
        carousel.setPadding(0, dp(36), 0, dp(36));
        carousel.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        LinearLayoutManager layoutManager = new LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false);
        carousel.setLayoutManager(layoutManager);

        PagerSnapHelper snapHelper = new PagerSnapHelper();
        snapHelper.attachToRecyclerView(carousel);

        snapSwitch.setOnCheckedChangeListener((buttonView, isChecked) -> {
            snapHelper.attachToRecyclerView(isChecked ? carousel : null);
        });

        PageDotsView pageDots = new PageDotsView(this, DESTINATIONS.size(), index -> {
            RecyclerView.SmoothScroller smoothScroller = new LinearSmoothScroller(MainActivity.this) {
                @Override
                public int calculateDtToFit(int viewStart, int viewEnd, int boxStart, int boxEnd, int snapPreference) {
                    return (boxStart + (boxEnd - boxStart) / 2) - (viewStart + (viewEnd - viewStart) / 2);
                }
            };
            smoothScroller.setTargetPosition(index);
            layoutManager.startSmoothScroll(smoothScroller);
        });

        carousel.addItemDecoration(new RecyclerView.ItemDecoration() {
            @Override
            public void getItemOffsets(@NonNull android.graphics.Rect outRect, @NonNull View view,
                                       @NonNull RecyclerView parent, @NonNull RecyclerView.State state) {
                int pos = parent.getChildAdapterPosition(view);
                int parentWidth = parent.getWidth();
                int cardWidth = Math.max(dp(220), (int) ((parentWidth - dp(64)) * 0.8f - dp(3)));
                int edgeInset = Math.max(dp(32), (parentWidth - cardWidth) / 2);

                if (pos == 0) {
                    outRect.left = edgeInset;
                } else {
                    outRect.left = dp(16);
                }
                if (pos == DESTINATIONS.size() - 1) {
                    outRect.right = edgeInset;
                }
            }
        });

        carousel.setAdapter(new RecyclerView.Adapter<CardViewHolder>() {
            @NonNull
            @Override
            public CardViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
                int parentWidth = parent.getWidth() > 0 ? parent.getWidth() : getResources().getDisplayMetrics().widthPixels;
                int cardWidth = Math.max(dp(220), (int) ((parentWidth - dp(64)) * 0.8f - dp(3)));

                FrameLayout wrapper = new FrameLayout(parent.getContext());
                wrapper.setClipChildren(false);
                wrapper.setLayoutParams(new RecyclerView.LayoutParams(cardWidth, dp(420)));

                DestinationCardView card = new DestinationCardView(parent.getContext());
                card.setLayoutParams(new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                ));
                card.setCameraDistance(1000f * getResources().getDisplayMetrics().density * 8f);
                wrapper.addView(card);
                return new CardViewHolder(wrapper, card);
            }

            @Override
            public void onBindViewHolder(@NonNull CardViewHolder holder, int position) {
                int parentWidth = carousel.getWidth() > 0 ? carousel.getWidth() : getResources().getDisplayMetrics().widthPixels;
                int cardWidth = Math.max(dp(220), (int) ((parentWidth - dp(64)) * 0.8f - dp(3)));
                RecyclerView.LayoutParams lp = (RecyclerView.LayoutParams) holder.itemView.getLayoutParams();
                if (lp.width != cardWidth) {
                    lp.width = cardWidth;
                    holder.itemView.setLayoutParams(lp);
                }
                holder.card.bind(DESTINATIONS.get(position));
            }

            @Override
            public int getItemCount() {
                return DESTINATIONS.size();
            }
        });

        Runnable applyVisualEffects = () -> {
            int width = carousel.getWidth();
            if (width <= 0) return;

            int closestPos = 0;
            float closestDist = Float.MAX_VALUE;

            for (int i = 0; i < carousel.getChildCount(); i++) {
                View wrapper = carousel.getChildAt(i);
                RecyclerView.ViewHolder vh = carousel.getChildViewHolder(wrapper);
                if (!(vh instanceof CardViewHolder)) continue;
                DestinationCardView card = ((CardViewHolder) vh).card;

                float frameMidX = wrapper.getLeft() + wrapper.getWidth() / 2f;
                float dist = Math.abs(frameMidX - width / 2f);
                if (dist < closestDist) {
                    closestDist = dist;
                    closestPos = vh.getAdapterPosition();
                }

                float rawProgress = (frameMidX - width / 2f) / width;
                float progress = isReduceMotion ? 0f : Math.max(-1f, Math.min(1f, rawProgress));

                float rotateY = progress * -25f;
                float scale = 1f - Math.abs(progress) * 0.12f;
                float offsetY = Math.abs(progress) * dpFloat(30);

                card.setRotationY(rotateY);
                card.setScaleX(scale);
                card.setScaleY(scale);
                card.setTranslationY(offsetY);
            }

            if (closestPos >= 0) {
                pageDots.setCurrentIndex(closestPos);
            }
        };

        carousel.addOnScrollListener(new RecyclerView.OnScrollListener() {
            @Override
            public void onScrolled(@NonNull RecyclerView rv, int dx, int dy) {
                applyVisualEffects.run();
            }
        });
        carousel.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            carousel.invalidateItemDecorations();
            applyVisualEffects.run();
        });

        body.addView(carousel);

        LinearLayout.LayoutParams dotsParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
        );
        dotsParams.topMargin = dp(8);
        dotsParams.bottomMargin = dp(16);
        pageDots.setLayoutParams(dotsParams);
        body.addView(pageDots);

        container.addView(body);
        return container;
    }

    // -------------------------------------------------------------------------
    // Bottom TabView Bar
    // -------------------------------------------------------------------------
    private View buildBottomTabBar() {
        LinearLayout wrapper = new LinearLayout(this);
        wrapper.setOrientation(LinearLayout.VERTICAL);
        wrapper.setBackgroundColor(Color.parseColor("#F5FFFFFF"));

        View topBorder = new View(this);
        topBorder.setBackgroundColor(Color.parseColor("#1A000000"));
        topBorder.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(1)));
        wrapper.addView(topBorder);

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setPadding(0, dp(8), 0, dp(8));

        tabScrollTransition = new TabButton(this, "scrollTransition", true);
        tabVisualEffect = new TabButton(this, "visualEffect", false);

        tabScrollTransition.setOnClickListener(v -> selectTab(true));
        tabVisualEffect.setOnClickListener(v -> selectTab(false));

        bar.addView(tabScrollTransition, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        bar.addView(tabVisualEffect, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        wrapper.addView(bar);

        return wrapper;
    }

    // -------------------------------------------------------------------------
    // Reusable DestinationCardView + Vector Symbol View + PageDots + TabButton
    // -------------------------------------------------------------------------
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
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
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

    static class PageDotsView extends LinearLayout {
        interface OnDotClickListener {
            void onDotClick(int index);
        }

        private final View[] dots;
        private final float[] dotWidths;
        private int currentIndex = 0;

        PageDotsView(Context context, int count, OnDotClickListener listener) {
            super(context);
            setOrientation(HORIZONTAL);
            setGravity(Gravity.CENTER);
            dots = new View[count];
            dotWidths = new float[count];

            float d = context.getResources().getDisplayMetrics().density;
            int w10 = (int) (10 * d);
            int w30 = (int) (30 * d);
            int gap = (int) (6 * d);
            int padV = (int) (17 * d);

            for (int i = 0; i < count; i++) {
                final int idx = i;
                FrameLayout hitTarget = new FrameLayout(context);
                hitTarget.setPadding(gap, padV, gap, padV);
                hitTarget.setOnClickListener(v -> listener.onDotClick(idx));

                View capsule = new View(context);
                float initWidth = (i == 0) ? w30 : w10;
                dotWidths[i] = initWidth;
                LayoutParams lp = new LayoutParams((int) initWidth, w10);
                capsule.setLayoutParams(lp);

                GradientDrawable bg = new GradientDrawable();
                bg.setCornerRadius(w10 / 2f);
                bg.setColor(i == 0 ? Color.parseColor("#09090B") : Color.argb(89, 113, 113, 122));
                capsule.setBackground(bg);

                hitTarget.addView(capsule);
                dots[i] = capsule;
                addView(hitTarget);
            }
        }

        void setCurrentIndex(int index) {
            if (index == currentIndex || index < 0 || index >= dots.length) return;
            int prev = currentIndex;
            currentIndex = index;

            float d = getResources().getDisplayMetrics().density;
            float w10 = 10f * d;
            float w30 = 30f * d;

            animateDot(prev, w10, Color.argb(89, 113, 113, 122));
            animateDot(index, w30, Color.parseColor("#09090B"));
        }

        private void animateDot(int i, float targetWidth, int color) {
            View dot = dots[i];
            GradientDrawable bg = (GradientDrawable) dot.getBackground();
            bg.setColor(color);

            ValueAnimator anim = ValueAnimator.ofFloat(dotWidths[i], targetWidth);
            anim.setDuration(280);
            anim.setInterpolator(new OvershootInterpolator(1.2f));
            anim.addUpdateListener(a -> {
                float val = (float) a.getAnimatedValue();
                dotWidths[i] = val;
                ViewGroup.LayoutParams lp = dot.getLayoutParams();
                lp.width = Math.round(val);
                dot.setLayoutParams(lp);
            });
            anim.start();
        }
    }

    static class TabButton extends LinearLayout {
        private final TabIconView icon;
        private final TextView label;

        TabButton(Context context, String text, boolean isStackIcon) {
            super(context);
            setOrientation(VERTICAL);
            setGravity(Gravity.CENTER);
            float d = context.getResources().getDisplayMetrics().density;

            icon = new TabIconView(context, isStackIcon);
            addView(icon, new LayoutParams((int) (24 * d), (int) (24 * d)));

            label = new TextView(context);
            label.setText(text);
            label.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
            LayoutParams lp = new LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
            );
            lp.topMargin = (int) (2 * d);
            addView(label, lp);
        }

        void setActive(boolean active) {
            int color = active ? Color.parseColor("#007AFF") : Color.parseColor("#8E8E93");
            icon.setActive(active, color);
            label.setTextColor(color);
        }
    }

    static class TabIconView extends View {
        private final boolean isStack;
        private boolean active;
        private int tintColor = Color.parseColor("#8E8E93");
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);

        TabIconView(Context context, boolean isStack) {
            super(context);
            this.isStack = isStack;
        }

        void setActive(boolean active, int color) {
            this.active = active;
            this.tintColor = color;
            invalidate();
        }

        @Override
        protected void onDraw(Canvas canvas) {
            float w = getWidth();
            float h = getHeight();
            paint.setColor(tintColor);
            paint.setStrokeWidth(w * 0.08f);
            paint.setStrokeCap(Paint.Cap.ROUND);
            paint.setStrokeJoin(Paint.Join.ROUND);

            if (isStack) {
                paint.setStyle(Paint.Style.STROKE);
                canvas.drawLine(w * 0.25f, h * 0.20f, w * 0.75f, h * 0.20f, paint);
                canvas.drawLine(w * 0.18f, h * 0.33f, w * 0.82f, h * 0.33f, paint);
                paint.setStyle(active ? Paint.Style.FILL_AND_STROKE : Paint.Style.STROKE);
                canvas.drawRoundRect(
                        new RectF(w * 0.14f, h * 0.45f, w * 0.86f, h * 0.86f),
                        w * 0.10f, w * 0.10f, paint
                );
            } else {
                paint.setStyle(Paint.Style.STROKE);
                canvas.drawRoundRect(
                        new RectF(w * 0.32f, h * 0.22f, w * 0.68f, h * 0.78f),
                        w * 0.08f, w * 0.08f, paint
                );
                canvas.drawArc(new RectF(w * 0.10f, h * 0.38f, w * 0.90f, h * 0.72f), 15f, 150f, false, paint);
            }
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
